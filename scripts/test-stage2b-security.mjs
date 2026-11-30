import { execFileSync } from 'node:child_process';
import { createHash, createHmac } from 'node:crypto';

const base = process.env.ADCMS_BASE_URL ?? 'http://localhost:8080';
const password = process.env.STAGE2B_TEST_PASSWORD ?? 'Stage2B-Test-Password-2026!';
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
let pass = 0;
let fail = 0;
function check(label, condition, detail = '') {
  if (condition) {
    pass += 1;
    console.log('PASS', label);
  } else {
    fail += 1;
    console.log('FAIL', label, detail);
  }
}
function totp(secretValue, stepOffset = 0) {
  const s = secretValue.replace(/=+$/g, '').toUpperCase();
  let bits = 0,
    acc = 0;
  const bytes = [];
  for (const ch of s) {
    const i = BASE32.indexOf(ch);
    acc = (acc << 5) | i;
    bits += 5;
    if (bits >= 8) {
      bytes.push((acc >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + stepOffset));
  const digest = createHmac('sha1', Buffer.from(bytes)).update(counter).digest();
  const offset = digest[digest.length - 1] & 0xf;
  const n =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);
  return String(n % 1000000).padStart(6, '0');
}
class Jar {
  cookies = new Map();
  absorb(response) {
    const setCookie = response.headers.getSetCookie?.() ?? [];
    for (const item of setCookie) {
      const [pair] = item.split(';');
      const [name, ...rest] = pair.split('=');
      this.cookies.set(name, rest.join('='));
    }
  }
  header() {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }
  csrf() {
    return this.cookies.get('adcms_csrf');
  }
}
async function request(path, jar, { method = 'GET', body, csrf = true, headers = {} } = {}) {
  const h = new Headers(headers);
  if (body !== undefined) h.set('content-type', 'application/json');
  if (csrf && jar.csrf() && !['GET', 'HEAD'].includes(method)) h.set('x-csrf-token', jar.csrf());
  const response = await fetch(`${base}/api/v1${path}`, {
    method,
    headers: h,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: 'manual',
    ...(jar.header()
      ? { headers: { ...Object.fromEntries(h), cookie: jar.header() } }
      : { headers: h }),
  });
  jar.absorb(response);
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    data = text;
  }
  return { response, data, text };
}
async function login(email, passwordValue) {
  const jar = new Jar();
  const result = await request('/auth/login', jar, {
    method: 'POST',
    body: { email, password: passwordValue },
    csrf: false,
  });
  return { jar, ...result };
}
async function me(jar) {
  return request('/auth/me', jar);
}
async function logout(jar) {
  return request('/auth/logout', jar, { method: 'POST' });
}
async function reauth(jar) {
  return request('/auth/reauthenticate', jar, { method: 'POST', body: { password } });
}
function psql(sql) {
  return execFileSync(
    'docker',
    [
      'compose',
      '-p',
      'adcms-local',
      '--env-file',
      'secrets/local-runtime.env',
      '-f',
      'compose.yaml',
      '-f',
      'compose.production.yaml',
      'exec',
      '-T',
      'postgres',
      'psql',
      '-U',
      'adcms_local',
      '-d',
      'adcms_local',
      '-tAc',
      sql,
    ],
    { encoding: 'utf8' },
  ).trim();
}
function flushRedis() {
  execFileSync(
    'docker',
    [
      'compose',
      '-p',
      'adcms-local',
      '--env-file',
      'secrets/local-runtime.env',
      '-f',
      'compose.yaml',
      '-f',
      'compose.production.yaml',
      'exec',
      '-T',
      'redis',
      'sh',
      '-c',
      'redis-cli -a "$REDIS_PASSWORD" FLUSHALL',
    ],
    { encoding: 'utf8' },
  );
}

flushRedis();

// Unauthenticated request
{
  const anon = new Jar();
  const result = await request('/users', anon);
  check(
    'unauthenticated protected API returns 401',
    result.response.status === 401,
    String(result.response.status),
  );
}

// Secretary: authenticated, permission denied, CSRF and logout replay.
const secretaryLogin = await login('qa.secretary@example.invalid', password);
check(
  'secretary login succeeds without MFA',
  secretaryLogin.response.status === 200,
  String(secretaryLogin.response.status),
);
const cookieHeader = secretaryLogin.response.headers.getSetCookie?.().join('; ') ?? '';
check(
  'session cookie is HttpOnly and SameSite=Lax',
  /HttpOnly/i.test(cookieHeader) && /SameSite=Lax/i.test(cookieHeader),
  cookieHeader,
);
const secretaryUsers = await request('/users', secretaryLogin.jar);
check(
  'deny-by-default: secretary cannot read users',
  secretaryUsers.response.status === 403,
  String(secretaryUsers.response.status),
);
const noCsrf = await request('/auth/logout', secretaryLogin.jar, { method: 'POST', csrf: false });
check(
  'CSRF protection rejects logout without token',
  noCsrf.response.status === 403,
  String(noCsrf.response.status),
);
const revoked = await logout(secretaryLogin.jar);
check(
  'logout succeeds with CSRF token',
  revoked.response.status === 200,
  String(revoked.response.status),
);
const replay = await me(secretaryLogin.jar);
check(
  'revoked session cookie is rejected',
  replay.response.status === 401,
  String(replay.response.status),
);

// Super admin: pending MFA cannot access admin APIs, then enroll/confirm.
const superLogin = await login('qa.super@example.invalid', password);
check(
  'privileged login requires MFA setup',
  superLogin.response.status === 200 && superLogin.data?.mfaSetupRequired === true,
  JSON.stringify(superLogin.data),
);
const pendingUsers = await request('/users', superLogin.jar);
check(
  'pending-MFA session cannot access user administration',
  pendingUsers.response.status === 403 && pendingUsers.data?.error?.code === 'MFA_REQUIRED',
  JSON.stringify(pendingUsers.data),
);
const noReauthEnroll = await request('/auth/mfa/enroll', superLogin.jar, { method: 'POST' });
check(
  'MFA enrollment requires re-authentication',
  noReauthEnroll.response.status === 403 && noReauthEnroll.data?.error?.code === 'REAUTH_REQUIRED',
  JSON.stringify(noReauthEnroll.data),
);
const superReauth = await reauth(superLogin.jar);
check(
  'password re-authentication succeeds',
  superReauth.response.status === 200,
  String(superReauth.response.status),
);
const enroll = await request('/auth/mfa/enroll', superLogin.jar, { method: 'POST' });
check(
  'MFA enrollment returns TOTP secret and QR',
  enroll.response.status === 200 && Boolean(enroll.data?.secret) && Boolean(enroll.data?.qrDataUrl),
  String(enroll.response.status),
);
const confirm = await request('/auth/mfa/confirm', superLogin.jar, {
  method: 'POST',
  body: { code: totp(enroll.data.secret) },
});
check(
  'MFA confirmation returns recovery codes',
  confirm.response.status === 200 && confirm.data?.recoveryCodes?.length === 10,
  JSON.stringify(confirm.data),
);
const superUsers = await request('/users?page=1&pageSize=5', superLogin.jar);
check(
  'MFA-verified super admin can read users',
  superUsers.response.status === 200,
  String(superUsers.response.status),
);
const audit = await request('/audit-logs?page=1&pageSize=20', superLogin.jar);
check(
  'audit-read endpoint returns records',
  audit.response.status === 200 && Array.isArray(audit.data?.items),
  String(audit.response.status),
);
const auditText = JSON.stringify(audit.data);
check(
  'audit payload has no password/token/secret fields',
  !/"(password|passwordHash|token|tokenHash|secret|mfaSecret|recoveryCodes)"\s*:/i.test(auditText),
  'sensitive-looking field found',
);

// Create branch-2 user for scope/IDOR tests.
const branch2 = '22222222-2222-4222-8222-222222222222';
const branch2User = await request('/users', superLogin.jar, {
  method: 'POST',
  body: {
    email: 'qa.branch2@example.invalid',
    displayName: 'QA Branch Two',
    password,
    roleKeys: ['SECRETARY'],
    branchIds: [branch2],
  },
});
check(
  'super admin can create branch-2 user',
  branch2User.response.status === 201 || branch2User.response.status === 200,
  String(branch2User.response.status),
);
const branch2Id = branch2User.data?.id;

// User, role and branch administration workflows.
const secretaryId = secretaryLogin.data?.user?.id;
const adminRoles = await request('/roles', superLogin.jar);
const ownerRole = adminRoles.data?.find((role) => role.key === 'CLINIC_OWNER');
const roleUpdate = await request(`/roles/${ownerRole.id}`, superLogin.jar, {
  method: 'PATCH',
  body: { permissionKeys: ownerRole.permissions },
});
check(
  'role permission update succeeds',
  roleUpdate.response.status === 200,
  String(roleUpdate.response.status),
);
const userUpdate = await request(`/users/${secretaryId}`, superLogin.jar, {
  method: 'PATCH',
  body: { displayName: 'QA Secretary Updated' },
});
check(
  'user profile update succeeds',
  userUpdate.response.status === 200,
  String(userUpdate.response.status),
);
const roleAssign = await request(`/users/${secretaryId}/roles`, superLogin.jar, {
  method: 'POST',
  body: { roleKeys: ['SECRETARY'] },
});
check(
  'user role assignment succeeds',
  [200, 201].includes(roleAssign.response.status),
  String(roleAssign.response.status),
);
const branchAssign = await request(`/users/${secretaryId}/branches`, superLogin.jar, {
  method: 'POST',
  body: {
    branchIds: ['11111111-1111-4111-8111-111111111111'],
    primaryBranchId: '11111111-1111-4111-8111-111111111111',
  },
});
check(
  'user branch assignment succeeds',
  [200, 201].includes(branchAssign.response.status),
  String(branchAssign.response.status),
);

// TOTP replay on a fresh pending session.
const superLogin2 = await login('qa.super@example.invalid', password);
const oldSessionCookie = superLogin2.jar.cookies.get('adcms_session');
const oldCsrf = superLogin2.jar.cookies.get('adcms_csrf');
const usedCode = totp(enroll.data.secret, 1);
const verifyFirst = await request('/auth/mfa/verify', superLogin2.jar, {
  method: 'POST',
  body: { code: usedCode },
});
check(
  'TOTP challenge succeeds',
  verifyFirst.response.status === 200,
  String(verifyFirst.response.status),
);
const oldJar = new Jar();
if (oldSessionCookie) oldJar.cookies.set('adcms_session', oldSessionCookie);
if (oldCsrf) oldJar.cookies.set('adcms_csrf', oldCsrf);
const oldSessionMe = await me(oldJar);
check(
  'session token rotates after MFA verification',
  oldSessionMe.response.status === 401,
  String(oldSessionMe.response.status),
);
const noReauthRoles = await request('/roles', superLogin2.jar);
const noReauthOwner = noReauthRoles.data?.find((role) => role.key === 'CLINIC_OWNER');
const noReauthRoleUpdate = await request(`/roles/${noReauthOwner.id}`, superLogin2.jar, {
  method: 'PATCH',
  body: { permissionKeys: noReauthOwner.permissions },
});
check(
  'role changes require re-authentication',
  noReauthRoleUpdate.response.status === 403 &&
    noReauthRoleUpdate.data?.error?.code === 'REAUTH_REQUIRED',
  JSON.stringify(noReauthRoleUpdate.data),
);
const superLogin3 = await login('qa.super@example.invalid', password);
const verifyReplay = await request('/auth/mfa/verify', superLogin3.jar, {
  method: 'POST',
  body: { code: usedCode },
});
check(
  'TOTP replay is rejected',
  verifyReplay.response.status === 401 && verifyReplay.data?.error?.code === 'MFA_REPLAY',
  JSON.stringify(verifyReplay.data),
);
const recovery = confirm.data.recoveryCodes[0];
const recoveryLogin = await login('qa.super@example.invalid', password);
const recoveryVerify = await request('/auth/mfa/verify', recoveryLogin.jar, {
  method: 'POST',
  body: { code: recovery, recovery: true },
});
check(
  'recovery code succeeds once',
  recoveryVerify.response.status === 200,
  String(recoveryVerify.response.status),
);
const recoveryLogin2 = await login('qa.super@example.invalid', password);
const recoveryReuse = await request('/auth/mfa/verify', recoveryLogin2.jar, {
  method: 'POST',
  body: { code: recovery, recovery: true },
});
check(
  'recovery code cannot be reused',
  recoveryReuse.response.status === 401,
  String(recoveryReuse.response.status),
);

// Branch admin scope and privilege escalation prevention.
flushRedis();
const branchAdminLogin = await login('qa.branchadmin@example.invalid', password);
if (branchAdminLogin.data?.mfaSetupRequired) {
  await reauth(branchAdminLogin.jar);
  const branchEnroll = await request('/auth/mfa/enroll', branchAdminLogin.jar, { method: 'POST' });
  const branchConfirm = await request('/auth/mfa/confirm', branchAdminLogin.jar, {
    method: 'POST',
    body: { code: totp(branchEnroll.data.secret) },
  });
  check(
    'branch admin MFA enrollment succeeds',
    branchConfirm.response.status === 200,
    String(branchConfirm.response.status),
  );
}
const branchAdminUsers = await request('/users?page=1&pageSize=100', branchAdminLogin.jar);
const branchAdminText = JSON.stringify(branchAdminUsers.data);
check(
  'branch admin list is branch-scoped',
  branchAdminUsers.response.status === 200 &&
    !branchAdminText.includes('qa.branch2@example.invalid'),
  String(branchAdminUsers.response.status),
);
const idor = await request(`/users/${branch2Id}`, branchAdminLogin.jar, {
  method: 'PATCH',
  body: { displayName: 'IDOR attempt' },
});
check(
  'branch admin cannot modify another branch user',
  idor.response.status === 403 || idor.response.status === 404,
  String(idor.response.status),
);
const escalation = await request('/users', branchAdminLogin.jar, {
  method: 'POST',
  body: {
    email: 'qa.escalate@example.invalid',
    displayName: 'Escalate',
    password,
    roleKeys: ['SUPER_ADMIN'],
    branchIds: [branch2],
  },
});
check(
  'branch admin cannot create a super admin',
  escalation.response.status === 403,
  String(escalation.response.status),
);
const roleEscalation = await request(`/users/${branch2Id}/roles`, branchAdminLogin.jar, {
  method: 'POST',
  body: { roleKeys: ['SUPER_ADMIN'] },
});
check(
  'branch admin cannot assign roles',
  roleEscalation.response.status === 403,
  String(roleEscalation.response.status),
);

// MFA verification rate limiting.
flushRedis();
const mfaRateLogin = await login('qa.super@example.invalid', password);
let mfaRateLimited = false;
for (let i = 0; i < 6; i += 1) {
  const attempt = await request('/auth/mfa/verify', mfaRateLogin.jar, {
    method: 'POST',
    body: { code: '000000' },
  });
  if (attempt.response.status === 429) mfaRateLimited = true;
}
check('MFA verification attempts are rate-limited', mfaRateLimited, 'no 429 observed');
flushRedis();

// Session token is hashed at rest and expiry is enforced.
const expiryLogin = await login('qa.secretary@example.invalid', password);
const rawToken = decodeURIComponent(expiryLogin.jar.cookies.get('adcms_session') ?? '');
const tokenHash = createHash('sha256').update(rawToken).digest('hex');
const stored = psql(`SELECT token_hash FROM sessions WHERE token_hash = '${tokenHash}'`);
check(
  'session token is stored as SHA-256 hash',
  stored === tokenHash && stored !== rawToken,
  stored,
);
psql(
  `UPDATE sessions SET created_at = now() - interval '2 minutes', idle_expires_at = now() - interval '1 minute' WHERE token_hash = '${tokenHash}'`,
);
const expired = await me(expiryLogin.jar);
check(
  'expired session is rejected',
  expired.response.status === 401 && expired.data?.error?.code === 'SESSION_EXPIRED',
  JSON.stringify(expired.data),
);

// Account lockout and Redis rate limiting.
flushRedis();
const lockCreate = await request('/users', superLogin.jar, {
  method: 'POST',
  body: {
    email: 'qa.lock@example.invalid',
    displayName: 'QA Lock',
    password,
    roleKeys: ['SECRETARY'],
    branchIds: ['11111111-1111-4111-8111-111111111111'],
  },
});
check(
  'lockout fixture created',
  lockCreate.response.status === 200 || lockCreate.response.status === 201,
  String(lockCreate.response.status),
);
for (let i = 0; i < 5; i += 1) await login('qa.lock@example.invalid', 'Wrong-Password-2026!');
const locked = await login('qa.lock@example.invalid', password);
check(
  'account lockout blocks correct password',
  locked.response.status === 401 && locked.data?.error?.code === 'INVALID_CREDENTIALS',
  JSON.stringify(locked.data),
);
flushRedis();
let rateLimited = false;
for (let i = 0; i < 11; i += 1) {
  const attempt = await login('qa.rate@example.invalid', 'Wrong-Password-2026!');
  if (attempt.response.status === 429) rateLimited = true;
}
check('Redis-backed login rate limit engages', rateLimited, 'no 429 observed');
flushRedis();

// Password change revokes sessions and old credentials.
const changeLogin = await login('qa.secretary@example.invalid', password);
const newPassword = 'Stage2B-New-Password-2026!';
const change = await request('/auth/password/change', changeLogin.jar, {
  method: 'POST',
  body: { currentPassword: password, newPassword },
});
check('password change succeeds', change.response.status === 200, String(change.response.status));
const oldSession = await me(changeLogin.jar);
check(
  'password change revokes existing session',
  oldSession.response.status === 401,
  String(oldSession.response.status),
);
const oldPassword = await login('qa.secretary@example.invalid', password);
check(
  'old password is rejected after change',
  oldPassword.response.status === 401,
  String(oldPassword.response.status),
);
const newLogin = await login('qa.secretary@example.invalid', newPassword);
check(
  'new password authenticates',
  newLogin.response.status === 200,
  String(newLogin.response.status),
);

console.log(`\n=== Stage 2B security summary: ${pass} passed, ${fail} failed ===`);
process.exit(fail ? 1 : 0);

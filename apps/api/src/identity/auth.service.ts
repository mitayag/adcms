import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { ServerConfig } from '@adcms/config/server';
import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { APP_CONFIG } from '../config/app-config.module';
import type { AuthContext } from './auth.types';
import {
  decryptSecret,
  encryptSecret,
  generateRecoveryCodes,
  generateTotpSecret,
  hashPassword,
  hashRecoveryCode,
  otpauthUrl,
  qrDataUrl,
  randomToken,
  sha256,
  verifyPassword,
  verifyRecoveryCode,
  verifyTotp,
} from './security';
import { RateLimitService } from './rate-limit.service';

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isPrivileged(roles: string[], config: ServerConfig): boolean {
  return roles.some((role) => config.auth.privilegedRoles.includes(role));
}

function assertPassword(password: string, config: ServerConfig): void {
  if (password.length < config.auth.passwordMinLength) {
    throw new BadRequestException({
      code: 'PASSWORD_POLICY',
      message: `Password must be at least ${config.auth.passwordMinLength} characters.`,
    });
  }
  if (password.length > config.auth.passwordMaxLength) {
    throw new BadRequestException({
      code: 'PASSWORD_POLICY',
      message: `Password must be at most ${config.auth.passwordMaxLength} characters.`,
    });
  }
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly rateLimit: RateLimitService,
    @Inject(APP_CONFIG) private readonly config: ServerConfig,
  ) {}

  private userInclude() {
    return {
      userRoles: {
        include: { role: { include: { rolePermissions: { include: { permission: true } } } } },
      },
      userBranches: { include: { branch: true } },
    } as const;
  }

  private mapAccess(user: {
    id: string;
    email: string;
    displayName: string;
    isActive: boolean;
    mfaEnabled: boolean;
    passwordChangedAt: Date | null;
    userRoles: { role: { key: string; rolePermissions: { permission: { key: string } }[] } }[];
    userBranches: {
      isPrimary: boolean;
      branch: { id: string; code: string; name: string };
    }[];
  }) {
    const roles = user.userRoles.map((item) => item.role.key);
    const permissions = Array.from(
      new Set(
        user.userRoles.flatMap((item) =>
          item.role.rolePermissions.map((entry) => entry.permission.key),
        ),
      ),
    );
    return {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        mfaEnabled: user.mfaEnabled,
        isActive: user.isActive,
      },
      roles,
      permissions,
      branches: user.userBranches.map((item) => ({
        id: item.branch.id,
        code: item.branch.code,
        name: item.branch.name,
        isPrimary: item.isPrimary,
      })),
      privileged: isPrivileged(roles, this.config),
    };
  }

  async login(input: {
    email: string;
    password: string;
    ip?: string;
    userAgent?: string;
    requestId?: string;
  }): Promise<{
    token: string;
    csrfToken: string;
    response: {
      user: ReturnType<AuthService['mapAccess']>['user'];
      roles: string[];
      permissions: string[];
      branches: ReturnType<AuthService['mapAccess']>['branches'];
      mfaRequired: boolean;
      mfaSetupRequired: boolean;
    };
  }> {
    const email = normalizeEmail(input.email);
    await this.rateLimit.consume(
      `auth:login:ip:${input.ip ?? 'unknown'}`,
      this.config.auth.loginRateLimit,
      this.config.auth.loginRateWindowSeconds,
    );
    await this.rateLimit.consume(
      `auth:login:email:${sha256(email)}`,
      this.config.auth.loginRateLimit,
      this.config.auth.loginRateWindowSeconds,
    );

    const user = await this.prisma.user.findFirst({
      where: { email },
      include: this.userInclude(),
    });
    if (!user || !user.isActive) {
      await this.audit.record({
        actorType: 'ANONYMOUS',
        action: 'auth.login.failed',
        entityType: 'Authentication',
        severity: 'SECURITY',
        requestId: input.requestId,
        ip: input.ip,
        userAgent: input.userAgent,
      });
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }
    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      await this.audit.record({
        actorUserId: user.id,
        actorType: 'ANONYMOUS',
        action: 'auth.login.locked',
        entityType: 'Authentication',
        severity: 'SECURITY',
        requestId: input.requestId,
        ip: input.ip,
        userAgent: input.userAgent,
      });
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }
    const valid = await verifyPassword(user.passwordHash, input.password, this.config);
    if (!valid) {
      const failedLoginCount = user.failedLoginCount + 1;
      const lockedUntil =
        failedLoginCount >= this.config.auth.loginMaxAttempts
          ? new Date(now.getTime() + this.config.auth.loginLockoutMinutes * 60_000)
          : null;
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginCount, lockedUntil },
      });
      await this.audit.record({
        actorUserId: user.id,
        actorType: 'ANONYMOUS',
        action: 'auth.login.failed',
        entityType: 'Authentication',
        severity: 'SECURITY',
        requestId: input.requestId,
        ip: input.ip,
        userAgent: input.userAgent,
      });
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: now },
    });
    const access = this.mapAccess(user);
    const token = randomToken(32);
    const csrfToken = randomToken(24);
    const mfaRequired = access.privileged && user.mfaEnabled;
    const mfaSetupRequired = access.privileged && !user.mfaEnabled;
    await this.prisma.session.create({
      data: {
        id: randomUUID(),
        userId: user.id,
        tokenHash: sha256(token),
        idleExpiresAt: new Date(now.getTime() + this.config.auth.sessionIdleMinutes * 60_000),
        absoluteExpiresAt: new Date(
          now.getTime() + this.config.auth.sessionAbsoluteHours * 3_600_000,
        ),
        mfaVerifiedAt: mfaRequired || mfaSetupRequired ? null : now,
        ...(input.ip ? { ip: input.ip } : {}),
        ...(input.userAgent ? { userAgent: input.userAgent } : {}),
      },
    });
    await this.audit.record({
      actorUserId: user.id,
      actorType: 'USER',
      action: mfaRequired || mfaSetupRequired ? 'auth.password.accepted' : 'auth.login.succeeded',
      entityType: 'Authentication',
      severity: 'INFO',
      requestId: input.requestId,
      ip: input.ip,
      userAgent: input.userAgent,
    });
    return {
      token,
      csrfToken,
      response: {
        user: access.user,
        roles: access.roles,
        permissions: access.permissions,
        branches: access.branches,
        mfaRequired,
        mfaSetupRequired,
      },
    };
  }

  async sessionByToken(token: string) {
    return this.prisma.session.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: { include: this.userInclude() } },
    });
  }

  async me(auth: AuthContext) {
    return {
      user: auth.user,
      roles: auth.roles,
      permissions: auth.permissions,
      branches: auth.branches,
      mfaPending: auth.mfaPending,
      mfaSetupRequired: auth.mfaSetupRequired,
    };
  }

  async logout(token: string | undefined, auth: AuthContext): Promise<void> {
    if (token) {
      await this.prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
    }
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      action: 'auth.logout',
      entityType: 'Authentication',
      severity: 'INFO',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
  }

  async enrollMfa(auth: AuthContext) {
    if (auth.user.mfaEnabled) {
      throw new ConflictException({
        code: 'MFA_ALREADY_ENABLED',
        message: 'MFA is already enabled.',
      });
    }
    const secret = generateTotpSecret();
    const encrypted = encryptSecret(secret, this.config);
    await this.prisma.user.update({
      where: { id: auth.user.id },
      data: { mfaSecretEnc: Buffer.from(encrypted, 'utf8') },
    });
    const uri = otpauthUrl(this.config.auth.mfaIssuer, auth.user.email, secret);
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      action: 'auth.mfa.enrollment.started',
      entityType: 'User',
      entityId: auth.user.id,
      severity: 'SECURITY',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
    return { secret, otpauthUrl: uri, qrDataUrl: await qrDataUrl(uri) };
  }

  async confirmMfa(auth: AuthContext, code: string) {
    await this.rateLimit.consume(
      `auth:mfa:${auth.user.id}`,
      this.config.auth.mfaRateLimit,
      this.config.auth.mfaRateWindowSeconds,
    );
    const user = await this.prisma.user.findUnique({ where: { id: auth.user.id } });
    if (!user?.mfaSecretEnc) {
      throw new BadRequestException({
        code: 'MFA_NOT_STARTED',
        message: 'Start MFA enrollment first.',
      });
    }
    const secret = decryptSecret(Buffer.from(user.mfaSecretEnc).toString('utf8'), this.config);
    const verification = verifyTotp(secret, code);
    if (!verification.valid) {
      throw new BadRequestException({
        code: 'MFA_INVALID',
        message: 'The verification code is invalid.',
      });
    }
    const recoveryCodes = generateRecoveryCodes(this.config.auth.mfaRecoveryCodeCount);
    const hashes = await Promise.all(
      recoveryCodes.map((item) => hashRecoveryCode(item, this.config)),
    );
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { mfaEnabled: true, mfaLastUsedStep: verification.step },
      }),
      this.prisma.mfaRecoveryCode.deleteMany({ where: { userId: user.id } }),
      this.prisma.mfaRecoveryCode.createMany({
        data: hashes.map((codeHash) => ({ userId: user.id, codeHash })),
      }),
      this.prisma.session.update({
        where: { id: auth.sessionId },
        data: { mfaVerifiedAt: now },
      }),
    ]);
    await this.audit.record({
      actorUserId: user.id,
      actorType: 'USER',
      action: 'auth.mfa.enabled',
      entityType: 'User',
      entityId: user.id,
      severity: 'SECURITY',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
    const token = await this.rotateSession(auth);
    return { recoveryCodes, token };
  }

  async verifyMfa(
    token: string,
    code: string,
    recovery: boolean,
    requestId?: string,
    ip?: string,
    userAgent?: string,
  ) {
    const session = await this.sessionByToken(token);
    if (!session || session.revokedAt || session.absoluteExpiresAt <= new Date()) {
      throw new UnauthorizedException({
        code: 'SESSION_EXPIRED',
        message: 'The session is no longer valid.',
      });
    }
    await this.rateLimit.consume(
      `auth:mfa:${session.userId}`,
      this.config.auth.mfaRateLimit,
      this.config.auth.mfaRateWindowSeconds,
    );
    const user = await this.prisma.user.findUnique({ where: { id: session.userId } });
    if (!user?.mfaEnabled || !user.mfaSecretEnc) {
      throw new UnauthorizedException({
        code: 'MFA_INVALID',
        message: 'MFA is not available for this account.',
      });
    }
    if (recovery) {
      const codes = await this.prisma.mfaRecoveryCode.findMany({
        where: { userId: user.id, usedAt: null },
      });
      for (const item of codes) {
        if (await verifyRecoveryCode(item.codeHash, code, this.config)) {
          const used = await this.prisma.mfaRecoveryCode.updateMany({
            where: { id: item.id, usedAt: null },
            data: { usedAt: new Date() },
          });
          if (used.count !== 1) break;
          await this.prisma.session.update({
            where: { id: session.id },
            data: { mfaVerifiedAt: new Date() },
          });
          await this.audit.record({
            actorUserId: user.id,
            actorType: 'USER',
            action: 'auth.mfa.recovery.used',
            entityType: 'Authentication',
            severity: 'SECURITY',
            requestId,
            ip,
            userAgent,
          });
          const rotated = await this.rotateSession({
            sessionId: session.id,
          } as AuthContext);
          return { verified: true, token: rotated };
        }
      }
      throw new UnauthorizedException({
        code: 'MFA_INVALID',
        message: 'The verification code is invalid.',
      });
    }

    const secret = decryptSecret(Buffer.from(user.mfaSecretEnc).toString('utf8'), this.config);
    const verification = verifyTotp(secret, code);
    if (!verification.valid) {
      await this.audit.record({
        actorUserId: user.id,
        actorType: 'USER',
        action: 'auth.mfa.failed',
        entityType: 'Authentication',
        severity: 'SECURITY',
        requestId,
        ip,
        userAgent,
      });
      throw new UnauthorizedException({
        code: 'MFA_INVALID',
        message: 'The verification code is invalid.',
      });
    }
    const replayGuard = await this.prisma.user.updateMany({
      where: {
        id: user.id,
        OR: [{ mfaLastUsedStep: null }, { mfaLastUsedStep: { lt: verification.step } }],
      },
      data: { mfaLastUsedStep: verification.step },
    });
    if (replayGuard.count !== 1) {
      throw new UnauthorizedException({
        code: 'MFA_REPLAY',
        message: 'The verification code has already been used.',
      });
    }
    await this.prisma.session.update({
      where: { id: session.id },
      data: { mfaVerifiedAt: new Date() },
    });
    await this.audit.record({
      actorUserId: user.id,
      actorType: 'USER',
      action: 'auth.mfa.succeeded',
      entityType: 'Authentication',
      severity: 'SECURITY',
      requestId,
      ip,
      userAgent,
    });
    const rotated = await this.rotateSession({ sessionId: session.id } as AuthContext);
    return { verified: true, token: rotated };
  }

  async reauthenticate(auth: AuthContext, password: string): Promise<void> {
    await this.rateLimit.consume(
      `auth:reauth:${auth.user.id}`,
      this.config.auth.mfaRateLimit,
      this.config.auth.mfaRateWindowSeconds,
    );
    const user = await this.prisma.user.findUnique({ where: { id: auth.user.id } });
    if (!user || !(await verifyPassword(user.passwordHash, password, this.config))) {
      throw new UnauthorizedException({
        code: 'REAUTH_FAILED',
        message: 'The password is incorrect.',
      });
    }
    await this.prisma.session.update({
      where: { id: auth.sessionId },
      data: { reauthAt: new Date() },
    });
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      action: 'auth.reauthenticated',
      entityType: 'Authentication',
      severity: 'SECURITY',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
  }

  private async rotateSession(auth: AuthContext): Promise<string> {
    const token = randomToken(32);
    await this.prisma.session.update({
      where: { id: auth.sessionId },
      data: { tokenHash: sha256(token) },
    });
    return token;
  }

  async changePassword(
    auth: AuthContext,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    assertPassword(newPassword, this.config);
    const user = await this.prisma.user.findUnique({ where: { id: auth.user.id } });
    if (!user || !(await verifyPassword(user.passwordHash, currentPassword, this.config))) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'The current password is incorrect.',
      });
    }
    const passwordHash = await hashPassword(newPassword, this.config);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash, passwordChangedAt: new Date() },
      }),
      this.prisma.session.deleteMany({ where: { userId: user.id } }),
    ]);
    await this.audit.record({
      actorUserId: user.id,
      actorType: 'USER',
      action: 'auth.password.changed',
      entityType: 'User',
      entityId: user.id,
      severity: 'SECURITY',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
  }

  async resetMfa(targetUserId: string, auth: AuthContext): Promise<void> {
    const target = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      include: this.userInclude(),
    });
    if (!target)
      throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found.' });
    const access = this.mapAccess(target);
    if (access.privileged && !auth.roles.includes('SUPER_ADMIN')) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Access is denied.' });
    }
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: target.id },
        data: { mfaEnabled: false, mfaSecretEnc: null, mfaLastUsedStep: null },
      }),
      this.prisma.mfaRecoveryCode.deleteMany({ where: { userId: target.id } }),
      this.prisma.session.deleteMany({ where: { userId: target.id } }),
    ]);
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      branchId: auth.branches[0]?.id ?? null,
      action: 'auth.mfa.reset',
      entityType: 'User',
      entityId: target.id,
      severity: 'SECURITY',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
  }
}

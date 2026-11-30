import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import { Algorithm, hash as argonHash, verify as argonVerify } from '@node-rs/argon2';
import QRCode from 'qrcode';
import type { ServerConfig } from '@adcms/config/server';

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export interface PasswordHashOptions {
  memoryCost: number;
  timeCost: number;
  parallelism: number;
}

export function passwordHashOptions(config: ServerConfig): PasswordHashOptions {
  return {
    memoryCost: config.auth.argon2MemoryKib,
    timeCost: config.auth.argon2TimeCost,
    parallelism: config.auth.argon2Parallelism,
  };
}

export async function hashPassword(password: string, config: ServerConfig): Promise<string> {
  return argonHash(password, { ...passwordHashOptions(config), algorithm: Algorithm.Argon2id });
}

export async function verifyPassword(
  storedHash: string,
  password: string,
  config: ServerConfig,
): Promise<boolean> {
  try {
    return await argonVerify(storedHash, password, {
      ...passwordHashOptions(config),
      algorithm: Algorithm.Argon2id,
    });
  } catch {
    return false;
  }
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function encryptionKey(config: ServerConfig): Buffer {
  if (!config.auth.encryptionKey) {
    throw new Error('AUTH_ENCRYPTION_KEY is not configured');
  }
  const key = Buffer.from(config.auth.encryptionKey, 'base64');
  if (key.length !== 32) throw new Error('AUTH_ENCRYPTION_KEY must decode to 32 bytes');
  return key;
}

export function encryptSecret(value: string, config: ServerConfig): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(config), iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, encrypted].map((part) => part.toString('base64url')).join('.');
}

export function decryptSecret(value: string, config: ServerConfig): string {
  const [ivPart, tagPart, dataPart] = value.split('.');
  if (!ivPart || !tagPart || !dataPart) throw new Error('Invalid encrypted secret');
  const decipher = createDecipheriv(
    'aes-256-gcm',
    encryptionKey(config),
    Buffer.from(ivPart, 'base64url'),
  );
  decipher.setAuthTag(Buffer.from(tagPart, 'base64url'));
  return Buffer.concat([
    decipher.update(Buffer.from(dataPart, 'base64url')),
    decipher.final(),
  ]).toString('utf8');
}

function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32[(value << (5 - bits)) & 31];
  return output;
}

function base32Decode(value: string): Buffer {
  const normalized = value.replace(/=+$/g, '').toUpperCase();
  let bits = 0;
  let accumulator = 0;
  const output: number[] = [];
  for (const char of normalized) {
    const index = BASE32.indexOf(char);
    if (index < 0) throw new Error('Invalid base32 secret');
    accumulator = (accumulator << 5) | index;
    bits += 5;
    if (bits >= 8) {
      output.push((accumulator >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(output);
}

export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20));
}

export function totpCode(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const offset = digest[digest.length - 1]! & 0x0f;
  const binary =
    ((digest[offset]! & 0x7f) << 24) |
    ((digest[offset + 1]! & 0xff) << 16) |
    ((digest[offset + 2]! & 0xff) << 8) |
    (digest[offset + 3]! & 0xff);
  return String(binary % 1_000_000).padStart(6, '0');
}

export interface TotpVerification {
  valid: boolean;
  step: number;
}

export function verifyTotp(secret: string, code: string, now = Date.now()): TotpVerification {
  const currentStep = Math.floor(now / 30_000);
  for (const step of [currentStep, currentStep - 1, currentStep + 1]) {
    if (safeEqual(totpCode(secret, step), code.trim())) return { valid: true, step };
  }
  return { valid: false, step: currentStep };
}

export function otpauthUrl(issuer: string, account: string, secret: string): string {
  const label = encodeURIComponent(`${issuer}:${account}`);
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: '6',
    period: '30',
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

export async function qrDataUrl(value: string): Promise<string> {
  return QRCode.toDataURL(value, { margin: 1, width: 240, errorCorrectionLevel: 'M' });
}

export function generateRecoveryCodes(count: number): string[] {
  return Array.from({ length: count }, () => {
    const raw = randomBytes(8).toString('hex').toUpperCase();
    return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
  });
}

export async function hashRecoveryCode(code: string, config: ServerConfig): Promise<string> {
  return argonHash(code.toUpperCase(), {
    ...passwordHashOptions(config),
    algorithm: Algorithm.Argon2id,
  });
}

export async function verifyRecoveryCode(
  storedHash: string,
  code: string,
  config: ServerConfig,
): Promise<boolean> {
  try {
    return await argonVerify(storedHash, code.trim().toUpperCase(), {
      ...passwordHashOptions(config),
      algorithm: Algorithm.Argon2id,
    });
  } catch {
    return false;
  }
}

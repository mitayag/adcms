import { Inject, Injectable } from '@nestjs/common';
import type { ServerConfig } from '@adcms/config/server';
import { PrismaService } from '../database/prisma.service';
import { APP_CONFIG } from '../config/app-config.module';

export interface AuditEvent {
  actorUserId?: string | null;
  actorType: 'USER' | 'ANONYMOUS' | 'SYSTEM';
  branchId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  severity?: 'INFO' | 'WARN' | 'SECURITY' | 'CRITICAL';
  beforeSummary?: unknown;
  afterSummary?: unknown;
  requestId?: string;
  ip?: string;
  userAgent?: string;
}

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordhash',
  'password_hash',
  'token',
  'tokenhash',
  'token_hash',
  'secret',
  'mfasecret',
  'mfa_secret',
  'recoverycode',
  'recovery_code',
  'csrf',
  'authorization',
  'cookie',
]);

function sanitize(value: unknown, depth = 0): unknown {
  if (depth > 4) return '[truncated]';
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => sanitize(item, depth + 1));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) =>
        SENSITIVE_KEYS.has(key.toLowerCase())
          ? [key, '[redacted]']
          : [key, sanitize(item, depth + 1)],
      ),
    );
  }
  return value;
}

@Injectable()
export class AuditService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(APP_CONFIG) private readonly config: ServerConfig,
  ) {}

  async record(event: AuditEvent): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorUserId: event.actorUserId ?? null,
          actorType: event.actorType,
          branchId: event.branchId ?? null,
          action: event.action,
          entityType: event.entityType,
          entityId: event.entityId ?? null,
          severity: event.severity ?? 'INFO',
          beforeSummary: sanitize(event.beforeSummary) as object | undefined,
          afterSummary: sanitize(event.afterSummary) as object | undefined,
          ...(event.ip ? { ip: event.ip } : {}),
          ...(event.userAgent ? { userAgent: event.userAgent } : {}),
          ...(event.requestId ? { requestId: event.requestId } : {}),
        },
      });
    } catch {
      // Audit failures must not expose payloads or crash a response; the
      // structured request log remains the operational signal.
    }
  }

  /** Reserved interface for Stage 3B patient-access auditing. */
  async patientAccess(input: {
    actorUserId: string;
    branchId?: string | null;
    patientId: string;
    action: 'patient.read' | 'patient.update' | 'patient.document.read';
    requestId?: string;
    ip?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.record({
      actorUserId: input.actorUserId,
      actorType: 'USER',
      branchId: input.branchId ?? null,
      action: input.action,
      entityType: 'Patient',
      entityId: input.patientId,
      severity: 'INFO',
      requestId: input.requestId,
      ip: input.ip,
      userAgent: input.userAgent,
    });
  }

  /** Reserved interface for Stage 5C financial-action auditing. */
  async financialAction(input: {
    actorUserId: string;
    branchId?: string | null;
    action: string;
    entityType: 'Payment' | 'Invoice' | 'Refund' | 'ReservationFee' | 'HmoClaim';
    entityId: string;
    requestId?: string;
    ip?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.record({
      actorUserId: input.actorUserId,
      actorType: 'USER',
      branchId: input.branchId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      severity: 'INFO',
      requestId: input.requestId,
      ip: input.ip,
      userAgent: input.userAgent,
    });
  }

  async list(input: {
    actorUserId?: string;
    branchIds?: string[];
    action?: string;
    entityType?: string;
    from?: Date;
    to?: Date;
    page: number;
    pageSize: number;
  }): Promise<{ items: unknown[]; total: number; page: number; pageSize: number }> {
    const where = {
      ...(input.actorUserId ? { actorUserId: input.actorUserId } : {}),
      ...(input.branchIds ? { branchId: { in: input.branchIds } } : {}),
      ...(input.action ? { action: input.action } : {}),
      ...(input.entityType ? { entityType: input.entityType } : {}),
      ...(input.from || input.to
        ? {
            occurredAt: {
              ...(input.from ? { gte: input.from } : {}),
              ...(input.to ? { lte: input.to } : {}),
            },
          }
        : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { occurredAt: 'desc' },
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return { items, total, page: input.page, pageSize: input.pageSize };
  }
}

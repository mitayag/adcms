import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { ServerConfig } from '@adcms/config/server';
import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { APP_CONFIG } from '../config/app-config.module';
import {
  ALLOW_PENDING_MFA_KEY,
  AUTHENTICATED_ONLY_KEY,
  IS_PUBLIC_KEY,
  PERMISSIONS_KEY,
  REAUTH_REQUIRED_KEY,
  SKIP_CSRF_KEY,
} from './auth.decorators';
import type { AuthContext } from './auth.types';
import { readCookie } from './cookies';
import { safeEqual, sha256 } from './security';

type RequestWithAuth = Request & { auth?: AuthContext };

function isPrivileged(roles: string[], config: ServerConfig): boolean {
  return roles.some((role) => config.auth.privilegedRoles.includes(role));
}

function isPublicRequest(reflector: Reflector, context: ExecutionContext): boolean {
  return Boolean(
    reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]),
  );
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
    @Inject(APP_CONFIG) private readonly config: ServerConfig,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (isPublicRequest(this.reflector, context)) return true;
    const allowPending = Boolean(
      this.reflector.getAllAndOverride<boolean>(ALLOW_PENDING_MFA_KEY, [
        context.getHandler(),
        context.getClass(),
      ]),
    );
    const reauthRequired = Boolean(
      this.reflector.getAllAndOverride<boolean>(REAUTH_REQUIRED_KEY, [
        context.getHandler(),
        context.getClass(),
      ]),
    );
    return this.authenticate(
      context.switchToHttp().getRequest<RequestWithAuth>(),
      allowPending,
      reauthRequired,
    );
  }

  private async authenticate(
    request: RequestWithAuth,
    allowPending: boolean,
    reauthRequired: boolean,
  ): Promise<boolean> {
    const token = readCookie(request, this.config.auth.sessionCookieName);
    if (!token) {
      throw new UnauthorizedException({
        code: 'UNAUTHENTICATED',
        message: 'Authentication is required.',
      });
    }
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: sha256(token) },
      include: {
        user: {
          include: {
            userRoles: {
              include: {
                role: { include: { rolePermissions: { include: { permission: true } } } },
              },
            },
            userBranches: { include: { branch: true } },
          },
        },
      },
    });
    const now = new Date();
    if (
      !session ||
      session.revokedAt ||
      session.absoluteExpiresAt <= now ||
      session.idleExpiresAt <= now ||
      !session.user.isActive
    ) {
      throw new UnauthorizedException({
        code: 'SESSION_EXPIRED',
        message: 'The session is no longer valid.',
      });
    }

    const roles = session.user.userRoles.map((item) => item.role.key);
    const permissions = Array.from(
      new Set(
        session.user.userRoles.flatMap((item) =>
          item.role.rolePermissions.map((entry) => entry.permission.key),
        ),
      ),
    );
    const branches = session.user.userBranches.map((item) => ({
      id: item.branch.id,
      code: item.branch.code,
      name: item.branch.name,
      isPrimary: item.isPrimary,
    }));
    const privileged = isPrivileged(roles, this.config);
    const mfaPending = privileged && !session.mfaVerifiedAt;
    request.auth = {
      sessionId: session.id,
      user: {
        id: session.user.id,
        email: session.user.email,
        displayName: session.user.displayName,
        isActive: session.user.isActive,
        mfaEnabled: session.user.mfaEnabled,
        passwordChangedAt: session.user.passwordChangedAt,
      },
      roles,
      permissions,
      branches,
      mfaPending,
      mfaSetupRequired: privileged && !session.user.mfaEnabled,
      reauthAt: session.reauthAt,
      reauthValid:
        Boolean(session.reauthAt) &&
        now.getTime() - session.reauthAt!.getTime() <=
          this.config.auth.reauthWindowMinutes * 60_000,
      ...(request.requestId ? { requestId: request.requestId } : {}),
      ...(request.ip ? { ip: request.ip } : {}),
      ...(typeof request.headers['user-agent'] === 'string'
        ? { userAgent: request.headers['user-agent'] }
        : {}),
    };

    // Sliding idle expiry, updated at most once per minute to keep request cost low.
    if (now.getTime() - session.lastSeenAt.getTime() > 60_000) {
      await this.prisma.session.update({
        where: { id: session.id },
        data: {
          lastSeenAt: now,
          idleExpiresAt: new Date(now.getTime() + this.config.auth.sessionIdleMinutes * 60_000),
        },
      });
    }

    if (mfaPending && !allowPending) {
      throw new ForbiddenException({
        code: 'MFA_REQUIRED',
        message: 'Multi-factor authentication is required.',
      });
    }
    if (reauthRequired && !request.auth.reauthValid) {
      throw new ForbiddenException({
        code: 'REAUTH_REQUIRED',
        message: 'Re-authentication is required for this operation.',
      });
    }
    return true;
  }
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly audit: AuditService,
    @Inject(APP_CONFIG) private readonly config: ServerConfig,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (isPublicRequest(this.reflector, context)) return true;
    const request = context.switchToHttp().getRequest<RequestWithAuth>();
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const authOnly = this.reflector.getAllAndOverride<boolean>(AUTHENTICATED_ONLY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!request.auth) throw new UnauthorizedException();
    if (authOnly && !required?.length) return true;
    const allowed =
      Boolean(required?.length) &&
      required!.every((permission) => request.auth?.permissions.includes(permission));
    if (!allowed) {
      if (request.auth) {
        await this.audit.record({
          actorUserId: request.auth.user.id,
          actorType: 'USER',
          action: 'auth.authorization.denied',
          entityType: 'Route',
          severity: 'SECURITY',
          afterSummary: {
            method: request.method,
            path: (request.originalUrl ?? request.url).split('?')[0],
            required: required ?? [],
          },
          requestId: request.auth.requestId,
          ip: request.auth.ip,
          userAgent: request.auth.userAgent,
        });
      }
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Access is denied.' });
    }
    return true;
  }
}

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(APP_CONFIG) private readonly config: ServerConfig,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (isPublicRequest(this.reflector, context)) return true;
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_CSRF_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (skip) return true;
    const cookie = readCookie(request, this.config.auth.csrfCookieName);
    const header = request.headers['x-csrf-token'];
    if (!cookie || typeof header !== 'string' || !safeEqual(cookie, header)) {
      throw new ForbiddenException({
        code: 'CSRF_INVALID',
        message: 'The request could not be verified.',
      });
    }
    return true;
  }
}

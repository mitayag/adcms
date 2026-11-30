import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ServerConfig } from '@adcms/config/server';
import { Prisma } from '@adcms/database';
import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AuthService } from '../identity/auth.service';
import type { AuthContext } from '../identity/auth.types';
import { hashPassword } from '../identity/security';
import { APP_CONFIG } from '../config/app-config.module';

const userAccessInclude = {
  userRoles: {
    include: { role: { include: { rolePermissions: { include: { permission: true } } } } },
  },
  userBranches: { include: { branch: true } },
} satisfies Prisma.UserInclude;

function mapUser(user: Prisma.UserGetPayload<{ include: typeof userAccessInclude }>) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    isActive: user.isActive,
    mfaEnabled: user.mfaEnabled,
    failedLoginCount: user.failedLoginCount,
    lockedUntil: user.lockedUntil,
    lastLoginAt: user.lastLoginAt,
    roles: user.userRoles.map((item) => ({
      id: item.role.id,
      key: item.role.key,
      name: item.role.name,
    })),
    branches: user.userBranches.map((item) => ({
      id: item.branch.id,
      code: item.branch.code,
      name: item.branch.name,
      isPrimary: item.isPrimary,
    })),
  };
}

function hasRole(auth: AuthContext, role: string): boolean {
  return auth.roles.includes(role);
}

function canSeeAllUsers(auth: AuthContext): boolean {
  return hasRole(auth, 'SUPER_ADMIN') || hasRole(auth, 'CLINIC_OWNER');
}

function branchScope(auth: AuthContext): string[] {
  return auth.branches.map((branch) => branch.id);
}

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly authService: AuthService,
    @Inject(APP_CONFIG) private readonly config: ServerConfig,
  ) {}

  async listUsers(auth: AuthContext, query: { q?: string; page?: string; pageSize?: string }) {
    const page = Math.max(1, Number(query.page ?? '1') || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize ?? '25') || 25));
    const where: Prisma.UserWhereInput = {
      ...(query.q
        ? {
            OR: [
              { email: { contains: query.q, mode: 'insensitive' } },
              { displayName: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(canSeeAllUsers(auth)
        ? {}
        : { userBranches: { some: { branchId: { in: branchScope(auth) } } } }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        include: userAccessInclude,
        orderBy: { displayName: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);
    return { items: items.map(mapUser), total, page, pageSize };
  }

  async createUser(
    auth: AuthContext,
    body: {
      email?: string;
      displayName?: string;
      password?: string;
      roleKeys?: string[];
      branchIds?: string[];
    },
  ) {
    if (!body.email || !body.displayName || !body.password) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Email, display name and password are required.',
      });
    }
    if (
      body.password.length < this.config.auth.passwordMinLength ||
      body.password.length > this.config.auth.passwordMaxLength
    ) {
      throw new BadRequestException({
        code: 'PASSWORD_POLICY',
        message: 'Password does not meet the configured policy.',
      });
    }
    if ((body.roleKeys?.length ?? 0) > 0 && !auth.permissions.includes('user.role.manage')) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'You cannot assign roles.' });
    }
    if ((body.branchIds?.length ?? 0) > 0 && !auth.permissions.includes('user.branch.manage')) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'You cannot assign branches.' });
    }
    const email = body.email.trim().toLowerCase();
    const existing = await this.prisma.user.findFirst({ where: { email } });
    if (existing)
      throw new ConflictException({
        code: 'EMAIL_EXISTS',
        message: 'A user with this email already exists.',
      });
    const roles = body.roleKeys?.length
      ? await this.prisma.role.findMany({ where: { key: { in: body.roleKeys } } })
      : [];
    if (roles.length !== (body.roleKeys?.length ?? 0)) {
      throw new BadRequestException({
        code: 'INVALID_ROLE',
        message: 'One or more roles are invalid.',
      });
    }
    const branches = body.branchIds?.length
      ? await this.prisma.branch.findMany({ where: { id: { in: body.branchIds } } })
      : [];
    if (branches.length !== (body.branchIds?.length ?? 0)) {
      throw new BadRequestException({
        code: 'INVALID_BRANCH',
        message: 'One or more branches are invalid.',
      });
    }
    const passwordHash = await hashPassword(body.password, this.config);
    const user = await this.prisma.user.create({
      data: {
        email,
        displayName: body.displayName.trim(),
        passwordHash,
        userRoles: { create: roles.map((role) => ({ roleId: role.id })) },
        userBranches: {
          create: branches.map((branch, index) => ({
            branchId: branch.id,
            isPrimary: index === 0,
          })),
        },
      },
      include: userAccessInclude,
    });
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      branchId: branches[0]?.id ?? auth.branches[0]?.id ?? null,
      action: 'user.created',
      entityType: 'User',
      entityId: user.id,
      severity: 'INFO',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
    return mapUser(user);
  }

  private async targetUser(auth: AuthContext, id: string) {
    const target = await this.prisma.user.findUnique({ where: { id }, include: userAccessInclude });
    if (!target)
      throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found.' });
    const targetIsPrivileged = target.userRoles.some((item) =>
      this.config.auth.privilegedRoles.includes(item.role.key),
    );
    if (targetIsPrivileged && !hasRole(auth, 'SUPER_ADMIN')) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Access is denied.' });
    }
    if (!canSeeAllUsers(auth)) {
      const scope = branchScope(auth);
      if (!target.userBranches.some((item) => scope.includes(item.branchId))) {
        throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Access is denied.' });
      }
    }
    return target;
  }

  async updateUser(
    auth: AuthContext,
    id: string,
    body: { displayName?: string; isActive?: boolean },
  ) {
    const target = await this.targetUser(auth, id);
    if (body.isActive === false && !auth.permissions.includes('user.deactivate')) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'You cannot deactivate users.' });
    }
    if (target.id === auth.user.id && body.isActive === false) {
      throw new BadRequestException({
        code: 'SELF_DEACTIVATE',
        message: 'You cannot deactivate your own account.',
      });
    }
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(body.displayName ? { displayName: body.displayName.trim() } : {}),
        ...(typeof body.isActive === 'boolean' ? { isActive: body.isActive } : {}),
      },
      include: userAccessInclude,
    });
    if (body.isActive === false) {
      await this.prisma.session.deleteMany({ where: { userId: id } });
    }
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      action: body.isActive === false ? 'user.deactivated' : 'user.updated',
      entityType: 'User',
      entityId: id,
      severity: 'INFO',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
    return mapUser(user);
  }

  async assignRoles(auth: AuthContext, id: string, roleKeys: string[]) {
    if (!hasRole(auth, 'SUPER_ADMIN')) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Access is denied.' });
    }
    const target = await this.prisma.user.findUnique({ where: { id }, include: userAccessInclude });
    if (!target)
      throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found.' });
    const roles = await this.prisma.role.findMany({ where: { key: { in: roleKeys } } });
    if (roles.length !== roleKeys.length) {
      throw new BadRequestException({
        code: 'INVALID_ROLE',
        message: 'One or more roles are invalid.',
      });
    }
    const removingSuper =
      target.userRoles.some((item) => item.role.key === 'SUPER_ADMIN') &&
      !roles.some((role) => role.key === 'SUPER_ADMIN');
    if (removingSuper) {
      const superCount = await this.prisma.userRole.count({
        where: { role: { key: 'SUPER_ADMIN' } },
      });
      if (superCount <= 1)
        throw new ConflictException({
          code: 'LAST_SUPER_ADMIN',
          message: 'The last Super Administrator role cannot be removed.',
        });
    }
    await this.prisma.$transaction([
      this.prisma.userRole.deleteMany({ where: { userId: id } }),
      this.prisma.userRole.createMany({
        data: roles.map((role) => ({ userId: id, roleId: role.id })),
      }),
      this.prisma.session.deleteMany({ where: { userId: id } }),
    ]);
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      action: 'user.roles.changed',
      entityType: 'User',
      entityId: id,
      severity: 'SECURITY',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
  }

  async assignBranches(
    auth: AuthContext,
    id: string,
    branchIds: string[],
    primaryBranchId?: string,
  ) {
    if (!hasRole(auth, 'SUPER_ADMIN')) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Access is denied.' });
    }
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target)
      throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found.' });
    const branches = await this.prisma.branch.findMany({ where: { id: { in: branchIds } } });
    if (branches.length !== branchIds.length) {
      throw new BadRequestException({
        code: 'INVALID_BRANCH',
        message: 'One or more branches are invalid.',
      });
    }
    if (primaryBranchId && !branchIds.includes(primaryBranchId)) {
      throw new BadRequestException({
        code: 'INVALID_BRANCH',
        message: 'The primary branch must be assigned.',
      });
    }
    await this.prisma.$transaction([
      this.prisma.userBranch.deleteMany({ where: { userId: id } }),
      this.prisma.userBranch.createMany({
        data: branchIds.map((branchId) => ({
          userId: id,
          branchId,
          isPrimary: branchId === primaryBranchId,
        })),
      }),
      this.prisma.session.deleteMany({ where: { userId: id } }),
    ]);
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      action: 'user.branches.changed',
      entityType: 'User',
      entityId: id,
      severity: 'SECURITY',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
  }

  async resetMfa(auth: AuthContext, id: string) {
    await this.targetUser(auth, id);
    await this.authService.resetMfa(id, auth);
  }

  async branches(auth: AuthContext) {
    const canSeeAll = hasRole(auth, 'SUPER_ADMIN') || hasRole(auth, 'CLINIC_OWNER');
    return this.prisma.branch.findMany({
      where: {
        isActive: true,
        ...(canSeeAll ? {} : { id: { in: branchScope(auth) } }),
      },
      orderBy: { name: 'asc' },
      select: { id: true, code: true, name: true, isActive: true },
    });
  }

  async roles() {
    const roles = await this.prisma.role.findMany({
      include: { rolePermissions: { include: { permission: true } } },
      orderBy: { key: 'asc' },
    });
    return roles.map((role) => ({
      id: role.id,
      key: role.key,
      name: role.name,
      permissions: role.rolePermissions.map((item) => item.permission.key),
    }));
  }

  async permissions() {
    return this.prisma.permission.findMany({ orderBy: { key: 'asc' } });
  }

  async updateRole(auth: AuthContext, id: string, permissionKeys: string[]) {
    const role = await this.prisma.role.findUnique({ where: { id } });
    if (!role) throw new NotFoundException({ code: 'ROLE_NOT_FOUND', message: 'Role not found.' });
    if (role.key === 'SUPER_ADMIN') {
      throw new ForbiddenException({
        code: 'FORBIDDEN',
        message: 'The Super Administrator role cannot be modified.',
      });
    }
    const permissions = await this.prisma.permission.findMany({
      where: { key: { in: permissionKeys } },
    });
    if (permissions.length !== permissionKeys.length) {
      throw new BadRequestException({
        code: 'INVALID_PERMISSION',
        message: 'One or more permissions are invalid.',
      });
    }
    await this.prisma.$transaction([
      this.prisma.rolePermission.deleteMany({ where: { roleId: id } }),
      this.prisma.rolePermission.createMany({
        data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
      }),
      this.prisma.session.deleteMany({ where: { user: { userRoles: { some: { roleId: id } } } } }),
    ]);
    await this.audit.record({
      actorUserId: auth.user.id,
      actorType: 'USER',
      action: 'role.permissions.changed',
      entityType: 'Role',
      entityId: id,
      severity: 'SECURITY',
      requestId: auth.requestId,
      ip: auth.ip,
      userAgent: auth.userAgent,
    });
  }

  async auditLogs(
    auth: AuthContext,
    query: {
      action?: string;
      entityType?: string;
      from?: string;
      to?: string;
      page?: string;
      pageSize?: string;
    },
  ) {
    const page = Math.max(1, Number(query.page ?? '1') || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize ?? '25') || 25));
    const canCross =
      auth.permissions.includes('audit.read.cross_branch') ||
      hasRole(auth, 'SUPER_ADMIN') ||
      hasRole(auth, 'CLINIC_OWNER');
    return this.audit.list({
      ...(query.action ? { action: query.action } : {}),
      ...(query.entityType ? { entityType: query.entityType } : {}),
      ...(query.from ? { from: new Date(query.from) } : {}),
      ...(query.to ? { to: new Date(query.to) } : {}),
      ...(canCross ? {} : { branchIds: branchScope(auth) }),
      page,
      pageSize,
    });
  }
}

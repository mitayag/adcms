import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CurrentAuth, RequirePermissions, RequireReauth } from '../identity/auth.decorators';
import { CsrfGuard, PermissionsGuard, SessionGuard } from '../identity/auth.guards';
import type { AuthContext } from '../identity/auth.types';

@ApiTags('users')
@Controller('users')
@UseGuards(SessionGuard, PermissionsGuard, CsrfGuard)
export class UsersController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  @RequirePermissions('user.read')
  list(
    @CurrentAuth() auth: AuthContext,
    @Query() query: { q?: string; page?: string; pageSize?: string },
  ) {
    return this.admin.listUsers(auth, query);
  }

  @Post()
  @RequirePermissions('user.create')
  @RequireReauth()
  create(
    @CurrentAuth() auth: AuthContext,
    @Body()
    body: {
      email?: string;
      displayName?: string;
      password?: string;
      roleKeys?: string[];
      branchIds?: string[];
    },
  ) {
    return this.admin.createUser(auth, body);
  }

  @Patch(':id')
  @RequirePermissions('user.update')
  @RequireReauth()
  update(
    @CurrentAuth() auth: AuthContext,
    @Param('id') id: string,
    @Body() body: { displayName?: string; isActive?: boolean },
  ) {
    return this.admin.updateUser(auth, id, body);
  }

  @Post(':id/roles')
  @RequirePermissions('user.role.manage')
  @RequireReauth()
  roles(
    @CurrentAuth() auth: AuthContext,
    @Param('id') id: string,
    @Body() body: { roleKeys?: string[] },
  ) {
    return this.admin.assignRoles(auth, id, body.roleKeys ?? []);
  }

  @Post(':id/branches')
  @RequirePermissions('user.branch.manage')
  @RequireReauth()
  branches(
    @CurrentAuth() auth: AuthContext,
    @Param('id') id: string,
    @Body() body: { branchIds?: string[]; primaryBranchId?: string },
  ) {
    return this.admin.assignBranches(auth, id, body.branchIds ?? [], body.primaryBranchId);
  }

  @Post(':id/mfa/reset')
  @RequirePermissions('user.update')
  @RequireReauth()
  resetMfa(@CurrentAuth() auth: AuthContext, @Param('id') id: string) {
    return this.admin.resetMfa(auth, id);
  }
}

@ApiTags('branches')
@Controller('branches')
@UseGuards(SessionGuard, PermissionsGuard, CsrfGuard)
export class BranchesController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  @RequirePermissions('branch.read')
  list(@CurrentAuth() auth: AuthContext) {
    return this.admin.branches(auth);
  }
}

@ApiTags('roles')
@Controller('roles')
@UseGuards(SessionGuard, PermissionsGuard, CsrfGuard)
export class RolesController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  @RequirePermissions('role.read')
  list() {
    return this.admin.roles();
  }

  @Get('permissions')
  @RequirePermissions('role.read')
  permissions() {
    return this.admin.permissions();
  }

  @Patch(':id')
  @RequirePermissions('role.manage')
  @RequireReauth()
  update(
    @CurrentAuth() auth: AuthContext,
    @Param('id') id: string,
    @Body() body: { permissionKeys?: string[] },
  ) {
    return this.admin.updateRole(auth, id, body.permissionKeys ?? []);
  }
}

@ApiTags('audit')
@Controller('audit-logs')
@UseGuards(SessionGuard, PermissionsGuard, CsrfGuard)
export class AuditController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  @RequirePermissions('audit.read')
  list(
    @CurrentAuth() auth: AuthContext,
    @Query()
    query: {
      action?: string;
      entityType?: string;
      from?: string;
      to?: string;
      page?: string;
      pageSize?: string;
    },
  ) {
    return this.admin.auditLogs(auth, query);
  }
}

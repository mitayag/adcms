import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import type { ServerConfig } from '@adcms/config/server';
import { APP_CONFIG } from '../config/app-config.module';
import { Inject } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  AllowPendingMfa,
  AuthenticatedOnly,
  CurrentAuth,
  Public,
  RequireReauth,
  SkipCsrf,
} from './auth.decorators';
import { CsrfGuard, PermissionsGuard, SessionGuard } from './auth.guards';
import type { AuthContext } from './auth.types';
import { clearAuthCookies, readCookie, setAuthCookies, setCookie } from './cookies';

@ApiTags('auth')
@Controller('auth')
@UseGuards(SessionGuard, PermissionsGuard, CsrfGuard)
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(APP_CONFIG) private readonly config: ServerConfig,
  ) {}

  @Public()
  @SkipCsrf()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Authenticate with email and password' })
  async login(
    @Body() body: { email?: string; password?: string },
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<unknown> {
    if (!body.email || !body.password) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }
    const result = await this.auth.login({
      email: body.email,
      password: body.password,
      ...(request.ip ? { ip: request.ip } : {}),
      ...(typeof request.headers['user-agent'] === 'string'
        ? { userAgent: request.headers['user-agent'] }
        : {}),
      ...(request.requestId ? { requestId: request.requestId } : {}),
    });
    setAuthCookies(response, result.token, result.csrfToken, this.config);
    return result.response;
  }

  @AllowPendingMfa()
  @AuthenticatedOnly()
  @Post('mfa/verify')
  @HttpCode(200)
  async verifyMfa(
    @Body() body: { code?: string; recovery?: boolean },
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @CurrentAuth() auth: AuthContext,
  ): Promise<{ verified: boolean; token?: string }> {
    const token = readCookie(request, this.config.auth.sessionCookieName);
    if (!token) {
      throw new UnauthorizedException({
        code: 'UNAUTHENTICATED',
        message: 'Authentication is required.',
      });
    }
    if (!body.code || !/^[A-Za-z0-9-]{6,20}$/.test(body.code)) {
      throw new UnauthorizedException({
        code: 'MFA_INVALID',
        message: 'The verification code is invalid.',
      });
    }
    const result = await this.auth.verifyMfa(
      token,
      body.code,
      Boolean(body.recovery),
      auth.requestId,
      auth.ip,
      auth.userAgent,
    );
    if (result.token)
      setCookie(response, this.config.auth.sessionCookieName, result.token, this.config, true);
    return result;
  }

  @AllowPendingMfa()
  @AuthenticatedOnly()
  @Get('me')
  async me(@CurrentAuth() auth: AuthContext): Promise<unknown> {
    return this.auth.me(auth);
  }

  @AllowPendingMfa()
  @AuthenticatedOnly()
  @Post('logout')
  @HttpCode(200)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @CurrentAuth() auth: AuthContext,
  ): Promise<{ ok: true }> {
    const token = readCookie(request, this.config.auth.sessionCookieName);
    await this.auth.logout(token, auth);
    clearAuthCookies(response, this.config);
    return { ok: true };
  }

  @AllowPendingMfa()
  @AuthenticatedOnly()
  @RequireReauth()
  @Post('mfa/enroll')
  @HttpCode(200)
  async enrollMfa(@CurrentAuth() auth: AuthContext): Promise<unknown> {
    return this.auth.enrollMfa(auth);
  }

  @AllowPendingMfa()
  @AuthenticatedOnly()
  @RequireReauth()
  @Post('mfa/confirm')
  @HttpCode(200)
  async confirmMfa(
    @Body() body: { code?: string },
    @Res({ passthrough: true }) response: Response,
    @CurrentAuth() auth: AuthContext,
  ): Promise<unknown> {
    if (!body.code) {
      throw new UnauthorizedException({
        code: 'MFA_INVALID',
        message: 'The verification code is invalid.',
      });
    }
    const result = await this.auth.confirmMfa(auth, body.code);
    if (result.token)
      setCookie(response, this.config.auth.sessionCookieName, result.token, this.config, true);
    return result;
  }

  @AllowPendingMfa()
  @AuthenticatedOnly()
  @Post('reauthenticate')
  @HttpCode(200)
  async reauthenticate(
    @Body() body: { password?: string },
    @CurrentAuth() auth: AuthContext,
  ): Promise<{ reauthenticated: true }> {
    if (!body.password) {
      throw new UnauthorizedException({
        code: 'REAUTH_FAILED',
        message: 'The password is incorrect.',
      });
    }
    await this.auth.reauthenticate(auth, body.password);
    return { reauthenticated: true };
  }

  @AuthenticatedOnly()
  @Post('password/change')
  @HttpCode(200)
  async changePassword(
    @Body() body: { currentPassword?: string; newPassword?: string },
    @Res({ passthrough: true }) response: Response,
    @CurrentAuth() auth: AuthContext,
  ): Promise<{ ok: true }> {
    if (!body.currentPassword || !body.newPassword) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'The current password is incorrect.',
      });
    }
    await this.auth.changePassword(auth, body.currentPassword, body.newPassword);
    clearAuthCookies(response, this.config);
    return { ok: true };
  }
}

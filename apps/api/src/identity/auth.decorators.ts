import { createParamDecorator, SetMetadata, type ExecutionContext } from '@nestjs/common';
import type { AuthContext } from './auth.types';

export const IS_PUBLIC_KEY = 'auth:public';
export const ALLOW_PENDING_MFA_KEY = 'auth:allow-pending-mfa';
export const AUTHENTICATED_ONLY_KEY = 'auth:authenticated-only';
export const PERMISSIONS_KEY = 'auth:permissions';
export const SKIP_CSRF_KEY = 'auth:skip-csrf';
export const REAUTH_REQUIRED_KEY = 'auth:reauth-required';

export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC_KEY, true);
export const AllowPendingMfa = (): MethodDecorator & ClassDecorator =>
  SetMetadata(ALLOW_PENDING_MFA_KEY, true);
export const AuthenticatedOnly = (): MethodDecorator & ClassDecorator =>
  SetMetadata(AUTHENTICATED_ONLY_KEY, true);
export const RequirePermissions = (...permissions: string[]): MethodDecorator & ClassDecorator =>
  SetMetadata(PERMISSIONS_KEY, permissions);
export const SkipCsrf = (): MethodDecorator & ClassDecorator => SetMetadata(SKIP_CSRF_KEY, true);
export const RequireReauth = (): MethodDecorator & ClassDecorator =>
  SetMetadata(REAUTH_REQUIRED_KEY, true);

export const CurrentAuth = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthContext => {
    const request = context.switchToHttp().getRequest<{ auth?: AuthContext }>();
    if (!request.auth) throw new Error('Auth context is unavailable');
    return request.auth;
  },
);

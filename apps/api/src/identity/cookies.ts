import type { Request, Response } from 'express';
import type { ServerConfig } from '@adcms/config/server';

export function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

export function setCookie(
  response: Response,
  name: string,
  value: string,
  config: ServerConfig,
  httpOnly: boolean,
): void {
  const maxAge = config.auth.sessionAbsoluteHours * 60 * 60 * 1000;
  response.cookie(name, value, {
    httpOnly,
    secure: config.auth.cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
}

export function setAuthCookies(
  response: Response,
  sessionToken: string,
  csrfToken: string,
  config: ServerConfig,
): void {
  setCookie(response, config.auth.sessionCookieName, sessionToken, config, true);
  setCookie(response, config.auth.csrfCookieName, csrfToken, config, false);
}

export function clearAuthCookies(response: Response, config: ServerConfig): void {
  const base = {
    secure: config.auth.cookieSecure,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 0,
  };
  response.clearCookie(config.auth.sessionCookieName, { ...base, httpOnly: true });
  response.clearCookie(config.auth.csrfCookieName, { ...base, httpOnly: false });
}

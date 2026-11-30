'use client';

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: { path: string; code: string; message?: string }[],
  ) {
    super(message);
  }
}

function csrfCookie(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  return document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('adcms_csrf='))
    ?.slice('adcms_csrf='.length);
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = csrfCookie();
    if (token) headers.set('x-csrf-token', decodeURIComponent(token));
  }
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });
  const text = await response.text();
  const payload = text ? (JSON.parse(text) as unknown) : undefined;
  if (!response.ok) {
    const record = (payload ?? {}) as {
      error?: {
        code?: string;
        message?: string;
        fields?: { path: string; code: string; message?: string }[];
      };
    };
    throw new ApiError(
      response.status,
      record.error?.code ?? 'REQUEST_FAILED',
      record.error?.message ?? 'The request could not be completed.',
      record.error?.fields,
    );
  }
  return payload as T;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  mfaEnabled: boolean;
  isActive: boolean;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  isPrimary: boolean;
}

export interface MeResponse {
  user: AuthUser;
  roles: string[];
  permissions: string[];
  branches: Branch[];
  mfaPending: boolean;
  mfaSetupRequired: boolean;
}

export interface LoginResponse {
  user: AuthUser;
  roles: string[];
  permissions: string[];
  branches: Branch[];
  mfaRequired: boolean;
  mfaSetupRequired: boolean;
}

export function getMe(): Promise<MeResponse> {
  return apiFetch<MeResponse>('/auth/me');
}

export function login(email: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function reauthenticate(password: string): Promise<{ reauthenticated: true }> {
  return apiFetch<{ reauthenticated: true }>('/auth/reauthenticate', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logout(): Promise<{ ok: true }> {
  return apiFetch<{ ok: true }>('/auth/logout', { method: 'POST' });
}

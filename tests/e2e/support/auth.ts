import { expect, test } from '@playwright/test';

export function installAuth(testScope: typeof test): void {
  testScope.beforeEach(async ({ context, baseURL }) => {
    const email = process.env.E2E_LOGIN_EMAIL;
    const password = process.env.E2E_LOGIN_PASSWORD;
    if (email && password) {
      const response = await context.request.post(`${baseURL}/api/v1/auth/login`, {
        data: { email, password },
      });
      expect(response.status()).toBe(200);
      return;
    }
    const cookie = process.env.E2E_AUTH_COOKIE;
    if (cookie) {
      await context.addCookies([
        {
          name: 'adcms_session',
          value: cookie,
          url: baseURL ?? 'http://127.0.0.1:3200',
          httpOnly: true,
          sameSite: 'Lax',
        },
      ]);
    }
  });
}

import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'adcms_session';

export function middleware(request: NextRequest): NextResponse {
  if (request.cookies.get(SESSION_COOKIE)) return NextResponse.next();
  const login = new URL('/login', request.url);
  login.searchParams.set('next', `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ['/dashboard/:path*', '/account/:path*', '/admin/:path*'],
};

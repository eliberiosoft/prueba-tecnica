import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { ROUTES } from '@/lib/paths';
import { readActiveSession, SESSION_COOKIE } from '@/lib/session';

function redirectTo(path: string, request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL(path, request.url));
}

export function proxy(request: NextRequest): NextResponse {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const hasActiveSession = readActiveSession(token) !== null;
  const isLoginPage = request.nextUrl.pathname === ROUTES.login;

  if (hasActiveSession && isLoginPage) {
    return redirectTo(ROUTES.products, request);
  }
  if (!hasActiveSession && !isLoginPage) {
    const response = redirectTo(ROUTES.login, request);
    if (token) {
      response.cookies.delete(SESSION_COOKIE);
    }
    return response;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!bff/|_next/static|_next/image|favicon.ico).*)'],
};

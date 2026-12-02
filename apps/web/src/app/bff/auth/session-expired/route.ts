import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { ROUTES } from '@/lib/paths';
import { SESSION_COOKIE } from '@/lib/session';

export function GET(request: NextRequest): NextResponse {
  const response = NextResponse.redirect(new URL(ROUTES.sessionExpiredNotice, request.url));
  response.cookies.delete(SESSION_COOKIE);
  return response;
}

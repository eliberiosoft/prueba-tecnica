import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { foreignOriginResponse } from '@/lib/bff-responses';
import { getWebConfig } from '@/lib/config';
import { HTTP_STATUS } from '@/lib/http';
import { isOriginAllowed } from '@/lib/origin';
import { SESSION_COOKIE } from '@/lib/session';

export function POST(request: NextRequest): NextResponse {
  if (
    !isOriginAllowed(request.method, request.headers.get('origin'), getWebConfig().publicOrigin)
  ) {
    return foreignOriginResponse();
  }
  const response = new NextResponse(null, { status: HTTP_STATUS.noContent });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}

import type { NextRequest } from 'next/server';
import type { NextResponse } from 'next/server';
import { forwardToApi } from '@/lib/api-proxy';
import {
  BFF_MESSAGES,
  foreignOriginResponse,
  jsonMessage,
  unauthorizedResponse,
} from '@/lib/bff-responses';
import { isAllowedBffPath } from '@/lib/bff-routes';
import { getWebConfig } from '@/lib/config';
import { HTTP_STATUS } from '@/lib/http';
import { isOriginAllowed } from '@/lib/origin';
import { SESSION_COOKIE } from '@/lib/session';

interface BffContext {
  params: Promise<{ path: string[] }>;
}

async function handle(request: NextRequest, { params }: BffContext): Promise<NextResponse> {
  if (
    !isOriginAllowed(request.method, request.headers.get('origin'), getWebConfig().publicOrigin)
  ) {
    return foreignOriginResponse();
  }
  const { path } = await params;
  if (!isAllowedBffPath(path)) {
    return jsonMessage(HTTP_STATUS.notFound, BFF_MESSAGES.notFound);
  }
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return unauthorizedResponse();
  }
  return forwardToApi(request, path, token);
}

export { handle as DELETE, handle as GET, handle as POST, handle as PUT };

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { requestLogin } from '@/lib/api-proxy';
import { BFF_MESSAGES, foreignOriginResponse, jsonMessage } from '@/lib/bff-responses';
import { getWebConfig } from '@/lib/config';
import { HTTP_STATUS } from '@/lib/http';
import { isOriginAllowed } from '@/lib/origin';
import { decodeSession, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';
import type { SessionUser } from '@/lib/types';

interface LoginResponse {
  accessToken: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const { publicOrigin } = getWebConfig();
  if (!isOriginAllowed(request.method, request.headers.get('origin'), publicOrigin)) {
    return foreignOriginResponse();
  }

  const apiResponse = await requestLogin(await request.text());
  if (!apiResponse.ok) {
    return new NextResponse(await apiResponse.text(), {
      status: apiResponse.status,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { accessToken } = (await apiResponse.json()) as LoginResponse;
  const session = decodeSession(accessToken);
  if (!session) {
    return jsonMessage(HTTP_STATUS.badGateway, BFF_MESSAGES.invalidToken);
  }

  const user: SessionUser = { username: session.username, role: session.role };
  const response = NextResponse.json(user);
  response.cookies.set(SESSION_COOKIE, accessToken, sessionCookieOptions(session, publicOrigin));
  return response;
}

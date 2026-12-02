import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { buildApiUrl } from './bff-routes';
import { unauthorizedResponse } from './bff-responses';
import { getWebConfig } from './config';
import { HTTP_STATUS } from './http';

const JSON_CONTENT_TYPE = 'application/json';
const REQUEST_ID_HEADER = 'X-Request-Id';
const METHODS_WITH_BODY: readonly string[] = ['POST', 'PUT', 'PATCH'];

function buildForwardHeaders(token: string, hasBody: boolean): Headers {
  const headers = new Headers({
    Authorization: `Bearer ${token}`,
    Accept: JSON_CONTENT_TYPE,
    [REQUEST_ID_HEADER]: crypto.randomUUID(),
  });
  if (hasBody) {
    headers.set('Content-Type', JSON_CONTENT_TYPE);
  }
  return headers;
}

async function relayResponse(apiResponse: Response): Promise<NextResponse> {
  const headers = new Headers();
  const contentType = apiResponse.headers.get('Content-Type');
  const requestId = apiResponse.headers.get(REQUEST_ID_HEADER);
  if (contentType) {
    headers.set('Content-Type', contentType);
  }
  if (requestId) {
    headers.set(REQUEST_ID_HEADER, requestId);
  }
  const body = apiResponse.status === HTTP_STATUS.noContent ? null : await apiResponse.text();
  return new NextResponse(body, { status: apiResponse.status, headers });
}

export async function forwardToApi(
  request: NextRequest,
  segments: readonly string[],
  token: string,
): Promise<NextResponse> {
  const hasBody = METHODS_WITH_BODY.includes(request.method);
  const apiResponse = await fetch(
    buildApiUrl(getWebConfig().apiInternalUrl, segments, request.nextUrl.search),
    {
      method: request.method,
      headers: buildForwardHeaders(token, hasBody),
      body: hasBody ? await request.text() : undefined,
      cache: 'no-store',
    },
  );
  if (apiResponse.status === HTTP_STATUS.unauthorized) {
    return unauthorizedResponse();
  }
  return relayResponse(apiResponse);
}

export function requestLogin(credentialsBody: string): Promise<Response> {
  return fetch(`${getWebConfig().apiInternalUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': JSON_CONTENT_TYPE, Accept: JSON_CONTENT_TYPE },
    body: credentialsBody,
    cache: 'no-store',
  });
}

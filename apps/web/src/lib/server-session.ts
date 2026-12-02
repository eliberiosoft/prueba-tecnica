import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ROUTES } from './paths';
import {
  canManageProducts,
  readActiveSession,
  SESSION_COOKIE,
  type SessionPayload,
} from './session';

export async function readSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function getSession(): Promise<SessionPayload | null> {
  return readActiveSession(await readSessionToken());
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    redirect(ROUTES.login);
  }
  return session;
}

export async function requireProductManager(): Promise<SessionPayload> {
  const session = await requireSession();
  if (!canManageProducts(session.role)) {
    redirect(ROUTES.products);
  }
  return session;
}

import Link from 'next/link';
import { LogoutButton } from '@/components/auth/logout-button';
import { ROUTES } from '@/lib/paths';
import type { SessionUser } from '@/lib/types';

export function SessionHeader({ user }: { user: SessionUser }) {
  return (
    <header className="app-header">
      <Link className="app-title" href={ROUTES.products}>
        Catálogo de Productos UPC
      </Link>
      <div className="session">
        <span>
          {user.username} · <strong>{user.role}</strong>
        </span>
        <LogoutButton />
      </div>
    </header>
  );
}

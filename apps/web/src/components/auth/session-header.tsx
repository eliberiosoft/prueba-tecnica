import Link from 'next/link';
import { LogoutButton } from '@/components/auth/logout-button';
import { ROUTES } from '@/lib/paths';
import type { SessionUser } from '@/lib/types';

export function SessionHeader({ user }: { user: SessionUser }) {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          className="rounded-sm text-base font-semibold text-gray-900 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          href={ROUTES.products}
        >
          Catálogo de Productos UPC
        </Link>
        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700">
          <span>
            {user.username} ·{' '}
            <strong className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
              {user.role}
            </strong>
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}

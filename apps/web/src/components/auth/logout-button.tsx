'use client';

import { useState } from 'react';
import { logout } from '@/lib/bff-client';
import { ROUTES } from '@/lib/paths';

const MENU_ITEM =
  'w-full rounded-sm px-3 py-2 text-left text-sm font-medium text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60';

export function LogoutButton() {
  const [submitting, setSubmitting] = useState(false);

  async function handleClick() {
    setSubmitting(true);
    await logout();
    window.location.assign(ROUTES.login);
  }

  return (
    <button className={MENU_ITEM} type="button" onClick={handleClick} disabled={submitting}>
      Cerrar sesión
    </button>
  );
}

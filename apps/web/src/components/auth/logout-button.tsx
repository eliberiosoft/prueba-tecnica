'use client';

import { useState } from 'react';
import { BUTTON } from '@/components/ui/styles';
import { logout } from '@/lib/bff-client';
import { ROUTES } from '@/lib/paths';

export function LogoutButton() {
  const [submitting, setSubmitting] = useState(false);

  async function handleClick() {
    setSubmitting(true);
    await logout();
    window.location.assign(ROUTES.login);
  }

  return (
    <button className={BUTTON.secondary} type="button" onClick={handleClick} disabled={submitting}>
      Cerrar sesión
    </button>
  );
}

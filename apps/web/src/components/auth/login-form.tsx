'use client';

import { useState, type FormEvent } from 'react';
import { ALERT, BUTTON, FIELD_CONTROL, FIELD_LABEL } from '@/components/ui/styles';
import { login } from '@/lib/bff-client';
import { ROUTES } from '@/lib/paths';

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);
    const result = await login({
      username: String(form.get('username') ?? ''),
      password: String(form.get('password') ?? ''),
    });
    if (result.ok) {
      window.location.assign(ROUTES.products);
      return;
    }
    setError(result.error.message);
    setSubmitting(false);
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="username" className={FIELD_LABEL}>
          Usuario
        </label>
        <input
          id="username"
          name="username"
          type="email"
          autoComplete="username"
          required
          className={`mt-1 ${FIELD_CONTROL}`}
        />
      </div>
      <div>
        <label htmlFor="password" className={FIELD_LABEL}>
          Contraseña
        </label>
        <input
          className={`mt-1 ${FIELD_CONTROL}`}
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {error && (
        <p className={ALERT.error} role="alert">
          {error}
        </p>
      )}
      <button className={`w-full ${BUTTON.primary}`} type="submit" disabled={submitting}>
        {submitting ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
}

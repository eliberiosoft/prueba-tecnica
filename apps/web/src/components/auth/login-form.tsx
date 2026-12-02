'use client';

import { useState, type FormEvent } from 'react';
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
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="username">Usuario</label>
        <input id="username" name="username" type="email" autoComplete="username" required />
      </div>
      <div className="field">
        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}
      <button className="button button-primary" type="submit" disabled={submitting}>
        {submitting ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
}

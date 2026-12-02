import { LoginForm } from '@/components/auth/login-form';

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const EXPIRED_FLAG = '1';

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { expirada } = await searchParams;

  return (
    <main className="login">
      <h1>Catálogo de Productos UPC</h1>
      <p className="muted">Ingrese con su usuario para continuar.</p>
      {expirada === EXPIRED_FLAG && (
        <p className="alert alert-warning" role="alert">
          Su sesión expiró. Vuelva a ingresar.
        </p>
      )}
      <LoginForm />
    </main>
  );
}

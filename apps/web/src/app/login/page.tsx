import { LoginForm } from '@/components/auth/login-form';
import { ALERT } from '@/components/ui/styles';

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const EXPIRED_FLAG = '1';

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { expirada } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-gray-900">
          Catálogo de Productos UPC
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          Ingrese con su usuario para continuar.
        </p>
        <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
          {expirada === EXPIRED_FLAG && (
            <p className={`mb-5 ${ALERT.warning}`} role="alert">
              Su sesión expiró. Vuelva a ingresar.
            </p>
          )}
          <LoginForm />
        </div>
      </div>
    </main>
  );
}

'use client';

import { BUTTON } from '@/components/ui/styles';

interface ProductsErrorProps {
  retry: () => void;
}

export default function ProductsError({ retry }: ProductsErrorProps) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div
        className="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-6"
        role="alert"
      >
        <h1 className="text-lg font-semibold text-red-900">No se pudo cargar la información.</h1>
        <p className="text-sm text-red-800">
          Ocurrió un error al comunicarse con el servidor. Intente de nuevo.
        </p>
        <button type="button" className={BUTTON.secondary} onClick={retry}>
          Reintentar
        </button>
      </div>
    </main>
  );
}

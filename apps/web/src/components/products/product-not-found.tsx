import Link from 'next/link';
import { ALERT, BUTTON, PAGE_CONTAINER, PAGE_TITLE } from '@/components/ui/styles';
import { ROUTES } from '@/lib/paths';

export function ProductNotFound() {
  return (
    <main className={PAGE_CONTAINER}>
      <h1 className={`mb-6 ${PAGE_TITLE}`}>Producto no encontrado</h1>
      <p className={`mb-6 ${ALERT.error}`} role="alert">
        El producto no existe o fue eliminado.
      </p>
      <Link className={BUTTON.secondary} href={ROUTES.products}>
        Volver al listado
      </Link>
    </main>
  );
}

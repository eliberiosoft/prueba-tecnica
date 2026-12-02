import Link from 'next/link';
import { ROUTES } from '@/lib/paths';

export function ProductNotFound() {
  return (
    <main>
      <h1>Producto no encontrado</h1>
      <p className="alert alert-error" role="alert">
        El producto no existe o fue eliminado.
      </p>
      <Link href={ROUTES.products}>Volver al listado</Link>
    </main>
  );
}

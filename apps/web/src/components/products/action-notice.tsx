const NOTICES: Record<string, string> = {
  creado: 'Producto creado correctamente.',
  actualizado: 'Producto actualizado correctamente.',
  eliminado: 'Producto eliminado correctamente.',
};

export function ActionNotice({ notice }: { notice: string | undefined }) {
  const message = notice ? NOTICES[notice] : undefined;
  if (!message) {
    return null;
  }
  return (
    <p className="alert alert-success" role="status">
      {message}
    </p>
  );
}

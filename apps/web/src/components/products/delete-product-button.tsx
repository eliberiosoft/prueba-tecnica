'use client';

import { useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ACTION_LINK } from '@/components/ui/styles';
import { deleteProduct } from '@/lib/bff-client';

interface DeleteProductButtonProps {
  productId: number;
  productLabel: string;
  redirectTo?: string;
  compact?: boolean;
}

export function DeleteProductButton({
  productId,
  productLabel,
  redirectTo,
  compact = false,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openDialog() {
    setError(null);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  async function confirmDelete() {
    setDeleting(true);
    const result = await deleteProduct(productId);
    setDeleting(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    closeDialog();
    if (redirectTo) {
      router.push(redirectTo);
    }
    router.refresh();
  }

  return (
    <>
      <button
        className={compact ? ACTION_LINK.danger : 'button button-danger'}
        type="button"
        onClick={openDialog}
      >
        Eliminar
      </button>
      <dialog className="dialog" ref={dialogRef} aria-labelledby={titleId}>
        <h2 id={titleId}>Eliminar producto</h2>
        <p>
          ¿Seguro que desea eliminar <strong>{productLabel}</strong>? Esta acción no se puede
          deshacer.
        </p>
        {error && (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button className="button" type="button" onClick={closeDialog} disabled={deleting}>
            Cancelar
          </button>
          <button
            className="button button-danger"
            type="button"
            onClick={confirmDelete}
            disabled={deleting}
          >
            {deleting ? 'Eliminando…' : 'Eliminar'}
          </button>
        </div>
      </dialog>
    </>
  );
}

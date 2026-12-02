'use client';

import { useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ACTION_LINK, ALERT, BUTTON } from '@/components/ui/styles';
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
        className={compact ? ACTION_LINK.danger : BUTTON.dangerSecondary}
        type="button"
        onClick={openDialog}
      >
        Eliminar
      </button>
      <dialog
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-gray-200 bg-white p-6 text-left whitespace-normal text-gray-900 shadow-xl backdrop:bg-gray-900/50"
        ref={dialogRef}
        aria-labelledby={titleId}
      >
        <h2 id={titleId} className="text-lg font-semibold text-gray-900">
          Eliminar producto
        </h2>
        <p className="mt-2 text-sm text-gray-700">
          ¿Seguro que desea eliminar <strong>{productLabel}</strong>? Esta acción no se puede
          deshacer.
        </p>
        {error && (
          <p className={`mt-4 ${ALERT.error}`} role="alert">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            className={BUTTON.secondary}
            type="button"
            onClick={closeDialog}
            disabled={deleting}
          >
            Cancelar
          </button>
          <button
            className={BUTTON.danger}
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

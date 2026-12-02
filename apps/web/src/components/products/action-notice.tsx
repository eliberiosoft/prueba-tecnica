import { ALERT } from '@/components/ui/styles';

const NOTICES = {
  creado: 'Producto creado correctamente.',
  actualizado: 'Producto actualizado correctamente.',
  eliminado: 'Producto eliminado correctamente.',
} as const;

export type NoticeKey = keyof typeof NOTICES;

export function isNoticeKey(value: string): value is NoticeKey {
  return Object.hasOwn(NOTICES, value);
}

export function ActionNotice({ notice }: { notice: string | undefined }) {
  if (notice === undefined || !isNoticeKey(notice)) {
    return null;
  }
  return (
    <p className={`mb-4 ${ALERT.success}`} role="status">
      {NOTICES[notice]}
    </p>
  );
}

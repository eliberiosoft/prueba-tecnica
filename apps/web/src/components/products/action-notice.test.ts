import { isValidElement } from 'react';
import { ALERT } from '@/components/ui/styles';
import { ActionNotice, isNoticeKey } from './action-notice';

interface NoticeProps {
  role: string;
  children: string;
}

function render(notice: string | undefined): NoticeProps | null {
  const element: unknown = ActionNotice({ notice });
  return isValidElement<NoticeProps>(element) ? element.props : null;
}

describe('ActionNotice', () => {
  it.each([
    ['creado', 'Producto creado correctamente.'],
    ['actualizado', 'Producto actualizado correctamente.'],
    ['eliminado', 'Producto eliminado correctamente.'],
  ])('muestra el mensaje de %s con role="status"', (notice, message) => {
    expect(render(notice)).toEqual({
      role: 'status',
      className: `mb-4 ${ALERT.success}`,
      children: message,
    });
  });

  it.each([undefined, '', 'constructor', 'toString', '__proto__', 'hasOwnProperty'])(
    'no muestra nada para %p',
    (notice) => {
      expect(ActionNotice({ notice })).toBeNull();
    },
  );
});

describe('isNoticeKey', () => {
  it('acepta solo las claves propias de los avisos', () => {
    expect(isNoticeKey('creado')).toBe(true);
    expect(isNoticeKey('constructor')).toBe(false);
    expect(isNoticeKey('__proto__')).toBe(false);
  });
});

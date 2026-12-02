import { avatarInitials, displayName } from './user-identity';

describe('displayName', () => {
  it('usa la parte local del correo como nombre', () => {
    expect(displayName('admin@prueba.local')).toBe('admin');
  });

  it('devuelve el usuario tal cual si no es un correo', () => {
    expect(displayName('admin')).toBe('admin');
  });

  it('devuelve el usuario completo si el correo no tiene parte local', () => {
    expect(displayName('@prueba.local')).toBe('@prueba.local');
  });
});

describe('avatarInitials', () => {
  it('toma la primera letra en mayúscula de un nombre simple', () => {
    expect(avatarInitials('admin@prueba.local')).toBe('A');
  });

  it('toma la inicial de las dos primeras palabras separadas por punto, guion o guion bajo', () => {
    expect(avatarInitials('juan.perez@prueba.local')).toBe('JP');
    expect(avatarInitials('ana-maria_lopez@prueba.local')).toBe('AM');
  });

  it('usa la primera letra del usuario si el nombre solo tiene separadores', () => {
    expect(avatarInitials('_@prueba.local')).toBe('_');
  });

  it('no parte en dos un carácter fuera del plano básico', () => {
    expect(avatarInitials('😀x@prueba.local')).toBe('😀');
  });
});

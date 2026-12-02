import { avatarInitials, displayName } from './user-identity';

describe('displayName', () => {
  it('usa la parte local del correo como nombre', () => {
    expect(displayName('admin@prueba.local')).toBe('admin');
  });

  it('devuelve el usuario tal cual si no es un correo', () => {
    expect(displayName('admin')).toBe('admin');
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
});

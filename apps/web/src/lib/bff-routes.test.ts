import { buildApiUrl, isAllowedBffPath } from './bff-routes';

describe('isAllowedBffPath', () => {
  it.each([
    [['products']],
    [['products', '5']],
    [['categories']],
    [['categories', 'BEB', 'subcategories']],
  ])('permite %j', (segments) => {
    expect(isAllowedBffPath(segments)).toBe(true);
  });

  it.each([[[]], [['auth', 'login']], [['health']], [['users']], [['products', '..', 'auth']]])(
    'rechaza %j',
    (segments) => {
      expect(isAllowedBffPath(segments)).toBe(false);
    },
  );
});

describe('buildApiUrl', () => {
  it('conserva la ruta y la query', () => {
    expect(buildApiUrl('http://api:3000', ['products'], '?page=2&pageSize=20')).toBe(
      'http://api:3000/products?page=2&pageSize=20',
    );
  });

  it('codifica cada segmento', () => {
    expect(buildApiUrl('http://api:3000', ['categories', 'A/B'], '')).toBe(
      'http://api:3000/categories/A%2FB',
    );
  });
});

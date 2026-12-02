import { activeSearchDraft, createSearchDraft } from './search-draft';

describe('borrador de búsqueda', () => {
  it('muestra lo que el usuario escribe mientras la búsqueda de la URL no cambia', () => {
    const draft = createSearchDraft('lec', '');

    expect(activeSearchDraft(draft, '')).toBe('lec');
  });

  it('descarta el borrador cuando la URL cambia por otra vía, como "Limpiar filtros"', () => {
    const draft = createSearchDraft('zzz', 'zzz');

    expect(activeSearchDraft(draft, '')).toBeNull();
  });

  it('descarta el borrador cuando la propia búsqueda ya se aplicó en la URL', () => {
    const draft = createSearchDraft('zzz', '');

    expect(activeSearchDraft(draft, 'zzz')).toBeNull();
  });

  it('no hay borrador si el usuario no escribió', () => {
    expect(activeSearchDraft(null, 'leche')).toBeNull();
  });
});

export interface SearchDraft {
  value: string;
  baseSearch: string;
}

export function createSearchDraft(value: string, currentSearch: string): SearchDraft {
  return { value, baseSearch: currentSearch };
}

export function activeSearchDraft(draft: SearchDraft | null, currentSearch: string): string | null {
  return draft !== null && draft.baseSearch === currentSearch ? draft.value : null;
}

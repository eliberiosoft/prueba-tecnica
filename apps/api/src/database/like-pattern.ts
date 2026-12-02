const LIKE_SPECIAL_CHARACTERS = /[\\%_]/g;
const LIKE_ESCAPE = '\\';
const ANY_TEXT = '%';

export function containsPattern(text: string): string {
  const literal = text.replace(LIKE_SPECIAL_CHARACTERS, (character) => LIKE_ESCAPE + character);
  return `${ANY_TEXT}${literal}${ANY_TEXT}`;
}

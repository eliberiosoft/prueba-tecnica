const EMAIL_SEPARATOR = '@';
const NAME_WORD_SEPARATOR = /[._-]+/;
const MAX_INITIALS = 2;

function firstCharacter(text: string): string {
  return Array.from(text)[0] ?? '';
}

export function displayName(username: string): string {
  return username.split(EMAIL_SEPARATOR)[0] || username;
}

export function avatarInitials(username: string): string {
  const initials = displayName(username)
    .split(NAME_WORD_SEPARATOR)
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((word) => firstCharacter(word).toUpperCase())
    .join('');
  return initials || firstCharacter(username);
}

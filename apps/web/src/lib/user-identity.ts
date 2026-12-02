const EMAIL_SEPARATOR = '@';
const NAME_WORD_SEPARATOR = /[._-]+/;
const MAX_INITIALS = 2;

export function displayName(username: string): string {
  return username.split(EMAIL_SEPARATOR)[0];
}

export function avatarInitials(username: string): string {
  return displayName(username)
    .split(NAME_WORD_SEPARATOR)
    .filter(Boolean)
    .slice(0, MAX_INITIALS)
    .map((word) => word[0].toUpperCase())
    .join('');
}

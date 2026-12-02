import { avatarInitials } from '@/lib/user-identity';

export function UserAvatar({ username }: { username: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white select-none"
    >
      {avatarInitials(username)}
    </span>
  );
}

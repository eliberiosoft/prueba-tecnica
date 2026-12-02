'use client';

import { useCallback, useEffect, useId, useRef, useState, type FocusEvent } from 'react';
import { LogoutButton } from '@/components/auth/logout-button';
import { UserAvatar } from '@/components/auth/user-avatar';
import { displayName } from '@/lib/user-identity';
import type { SessionUser } from '@/lib/types';

const CLOSE_KEY = 'Escape';

function useDismiss(isOpen: boolean, close: () => void) {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        close();
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === CLOSE_KEY) {
        close();
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, close]);

  return { containerRef, triggerRef };
}

export function UserMenu({ user }: { user: SessionUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const close = useCallback(() => setIsOpen(false), []);
  const { containerRef, triggerRef } = useDismiss(isOpen, close);

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      close();
    }
  }

  return (
    <div className="relative" ref={containerRef} onBlur={handleBlur}>
      <button
        aria-controls={panelId}
        aria-expanded={isOpen}
        aria-label="Menú de usuario"
        className="group rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
      >
        <UserAvatar username={user.username} />
      </button>
      <div
        className="absolute right-0 z-20 mt-2 w-64 rounded-md border border-gray-200 bg-white shadow-lg"
        hidden={!isOpen}
        id={panelId}
      >
        <div className="border-b border-gray-200 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            {displayName(user.username)}
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
              {user.role}
            </span>
          </p>
          <p className="text-sm break-all text-gray-600">{user.username}</p>
        </div>
        <div className="p-1">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}

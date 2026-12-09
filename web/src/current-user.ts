// Remembers which sample user the app is acting as (the "Use as" box).
// Saved in the browser so it survives a page refresh. Practice only, not secure.

import { makeVar } from "@apollo/client";
import { useReactiveVar } from "@apollo/client/react";

const STORAGE_KEY = 'expense-claim.userId';

function readStoredUserId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

const currentUserId = makeVar(readStoredUserId());

export function getCurrentUserId(): string | null {
  return currentUserId();
}

export function useCurrentUserId(): string | null {
  return useReactiveVar(currentUserId);
}


export function setCurrentUserId(userId: string): void {
  currentUserId(userId);

  try {
    localStorage.setItem(STORAGE_KEY, userId);
  } catch {
    // The current tab can still use the selection until it is refreshed.
  }
}
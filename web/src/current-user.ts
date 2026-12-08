// Remembers which sample user the app is acting as (the "Use as" box).
// Saved in the browser so it survives a page refresh. Practice only, not secure.

const STORAGE_KEY = 'expense-claim.userId';

export function getCurrentUserId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage can be unavailable (e.g. some private modes)
  }
}

export function setCurrentUserId(userId: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, userId);
  } catch {
    // ignore: the choice just won't survive a refresh
  }
}
export const MAX_WRONG_TRIES = 5;
export const LOCKED_MINUTES = 15;
export type LockState = { failedLoginCount: number; lockedUntil: Date | null };

export function isLocked(state: LockState, now: Date): boolean {
  return state.lockedUntil !== null && state.lockedUntil > now;
}
export function afterWrongPassword(state: LockState, now: Date): LockState {
  /* count + 1; at 5, lock until now + 15 min */
  const lockRanOut = state.lockedUntil !== null && !isLocked(state, now);
  const previousCount = lockRanOut ? 0 : state.failedLoginCount;

  const newCount = previousCount + 1;

  if (newCount >= MAX_WRONG_TRIES) {
    return {
      failedLoginCount: newCount,
      lockedUntil: new Date(now.getTime() + LOCKED_MINUTES * 60 * 1000),
    };
  }

  return { failedLoginCount: newCount, lockedUntil: null };
}
export function afterRightPassword(): LockState {
  /* count 0, no lock */
  return { failedLoginCount: 0, lockedUntil: null };
}

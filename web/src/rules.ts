import BigNumber from 'bignumber.js';

// The same checks the server makes, so the screen can warn the user straight away.
// The server still checks everything again (the screen can be skipped).

// Digits, then at most 2 decimals: "10", "10.5", "10.50"
export const AMOUNT_PATTERN = /^\d{1,19}(\.\d{1,2})?$/;

export function isMoreThanZero(amount: string): boolean {
  return new BigNumber(amount).isGreaterThan(0);
}

// Today's date in Malaysia, 'YYYY-MM-DD', matching the server's rule 7
export function todayInMalaysia(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date());
}
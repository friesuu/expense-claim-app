import BigNumber from 'bignumber.js';

// Adds money amounts exactly, and returns the total with 2 decimals.
// Example: ['10.10', '20.20'] → '30.30'. No amounts → '0.00'.
export function sumAmounts(amounts: string[]): string {
  return amounts
    .reduce((total, amount) => total.plus(amount), new BigNumber(0))
    .toFixed(2);
}

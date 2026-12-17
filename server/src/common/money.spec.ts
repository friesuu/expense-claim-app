import { describe, expect, it } from 'vitest';
import { sumAmounts } from './money.js';

describe('sumAmounts', () => {
  it('adds expense amounts exactly and keeps two decimal places', () => {
    expect(sumAmounts(['10.10', '20.20'])).toBe('30.30');
  });
    // Test #3: plain JavaScript gives 0.1 + 0.2 = 0.30000000000000004
  it('adds RM0.10 and RM0.20 to exactly RM0.30', () => {
    expect(sumAmounts(['0.10', '0.20'])).toBe('0.30');
  });
});

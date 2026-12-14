import { describe, expect, it } from 'vitest';
import { sumAmounts } from './money.js';

describe('sumAmounts', () => {
  it('adds expense amounts exactly and keeps two decimal places', () => {
    expect(sumAmounts(['10.10', '20.20'])).toBe('30.30');
  });
});

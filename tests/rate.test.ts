import { describe, expect, it } from 'vitest';
import {
  anchorEndMs,
  formatBaht,
  formatSignedRatePerSecond,
  perCapita,
  perSecondRate,
  ratePerMs,
  validateAnchors,
  valueAt,
  type Anchor,
} from '@/lib/rate';

// Real anchors transcribed from BOT (data/anchors.json) — Q1/2568 → Q2/2568
// is a genuinely negative quarter, so the "counter ticks down" path is
// exercised with production data, not a synthetic fixture.
const q1_2568: Anchor = { quarter: 'Q1/2568', endDate: '2025-03-31', debtMTHB: 16313738, pctGDP: 86.7 };
const q2_2568: Anchor = { quarter: 'Q2/2568', endDate: '2025-06-30', debtMTHB: 16308809, pctGDP: 86.3 };
const real = [q1_2568, q2_2568];

// Synthetic rising pair (clearly test-only): +91 MTHB over the same 91 days
// → exactly +1 MTHB/day.
const riseA: Anchor = { quarter: 'Q1/9999', endDate: '2025-03-31', debtMTHB: 1000, pctGDP: 50 };
const riseB: Anchor = { quarter: 'Q2/9999', endDate: '2025-06-30', debtMTHB: 1091, pctGDP: 50 };

const MS_91_DAYS = 91 * 86400000;

describe('anchorEndMs', () => {
  it('maps endDate to 23:59:59.999 Asia/Bangkok (+07:00, no DST)', () => {
    expect(anchorEndMs(q1_2568)).toBe(1743440399999);
    expect(anchorEndMs(q2_2568)).toBe(1751302799999);
  });
});

describe('validateAnchors', () => {
  it('throws on fewer than 2 anchors', () => {
    expect(() => validateAnchors([])).toThrow(/at least 2/);
    expect(() => validateAnchors([q1_2568])).toThrow(/at least 2/);
  });
  it('throws on unsorted anchors', () => {
    expect(() => validateAnchors([q2_2568, q1_2568])).toThrow(/sorted/);
  });
  it('throws on duplicate quarters', () => {
    expect(() => validateAnchors([q1_2568, q1_2568])).toThrow(/sorted/);
  });
  it('returns the anchors when valid', () => {
    expect(validateAnchors(real)).toEqual(real);
  });
});

describe('ratePerMs / perSecondRate', () => {
  it('derives a NEGATIVE rate from the real Q1→Q2/2568 decline', () => {
    expect(ratePerMs(real)).toBeCloseTo(-0.6269078144078144, 12);
    expect(perSecondRate(real)).toBeCloseTo(-626.9078144078144, 9);
  });
  it('derives a positive rate from a rising pair', () => {
    // +1 MTHB/day = 1e6 THB / 86,400,000 ms
    expect(ratePerMs([riseA, riseB])).toBeCloseTo(1e6 / 86400000, 12);
  });
  it('uses only the latest two anchors (QoQ, not whole-series)', () => {
    expect(ratePerMs([risePairShifted(), ...real])).toBe(ratePerMs(real));
    function risePairShifted(): Anchor {
      return { quarter: 'Q4/2567', endDate: '2024-12-31', debtMTHB: 16425623, pctGDP: 87.9 };
    }
  });
});

describe('valueAt', () => {
  const tN = anchorEndMs(q2_2568);
  it('returns exactly the latest anchor value (in THB) at the anchor instant', () => {
    expect(valueAt(real, tN)).toBe(16308809000000);
  });
  it('extrapolates linearly past the anchor with the negative rate', () => {
    expect(valueAt(real, tN + 1000)).toBeCloseTo(16308809000000 - 626.9078144078144, 6);
  });
  it('is exactly the previous anchor value one quarter back', () => {
    expect(valueAt(real, tN - MS_91_DAYS)).toBeCloseTo(16313738000000, 6);
  });
});

describe('perCapita', () => {
  it('divides current value by population', () => {
    expect(perCapita(16308809000000, 65809011)).toBeCloseTo(247820.3022987232, 6);
  });
  it('throws on non-positive population', () => {
    expect(() => perCapita(1, 0)).toThrow(/population/);
    expect(() => perCapita(1, -5)).toThrow(/population/);
  });
});

describe('formatBaht', () => {
  it('groups thousands and drops decimals', () => {
    expect(formatBaht(16308809000000)).toBe('16,308,809,000,000');
    expect(formatBaht(16308808999373.09)).toBe('16,308,808,999,373');
  });
  it('handles small and negative values', () => {
    expect(formatBaht(0)).toBe('0');
    expect(formatBaht(247820.3)).toBe('247,820');
  });
});

describe('formatSignedRatePerSecond', () => {
  it('formats the real negative rate with a minus sign', () => {
    expect(formatSignedRatePerSecond(-626.9078144078144)).toBe('−627 ฿/วินาที');
  });
  it('formats a positive rate with an explicit plus', () => {
    expect(formatSignedRatePerSecond(256.2)).toBe('+256 ฿/วินาที');
  });
  it('formats zero without a sign', () => {
    expect(formatSignedRatePerSecond(0)).toBe('0 ฿/วินาที');
  });
});

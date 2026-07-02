/**
 * Core math for the debt counter. Pure and deterministic: no clocks, no I/O,
 * no React — callers pass timestamps in. See docs/SPEC.md §3.
 *
 * The ticking rate is the latest quarter-over-quarter delta, which is
 * legitimately negative in some quarters — a negative rate (counter ticking
 * down) is expected behavior, not an error.
 */

export interface Anchor {
  /** Buddhist-era quarter label as shown by BOT, e.g. "Q2/2568" */
  quarter: string;
  /** Calendar quarter end date, e.g. "2025-06-30" */
  endDate: string;
  /** Outstanding household loans, million THB (BOT row "รวม") */
  debtMTHB: number;
  /** Household debt to GDP, percent */
  pctGDP: number;
}

const MTHB = 1e6; // million THB → THB

/** Quarter-end instant: 23:59:59.999 Asia/Bangkok (fixed +07:00, no DST). */
export function anchorEndMs(anchor: Anchor): number {
  const ms = Date.parse(`${anchor.endDate}T23:59:59.999+07:00`);
  if (Number.isNaN(ms)) throw new Error(`invalid endDate "${anchor.endDate}"`);
  return ms;
}

export function validateAnchors(anchors: Anchor[]): Anchor[] {
  if (anchors.length < 2) throw new Error('need at least 2 anchors to derive a rate');
  for (let i = 1; i < anchors.length; i++) {
    if (anchorEndMs(anchors[i - 1]) >= anchorEndMs(anchors[i])) {
      throw new Error('anchors must be sorted by endDate ascending, without duplicates');
    }
  }
  return anchors;
}

/** THB per millisecond, from the latest two anchors (QoQ). May be negative. */
export function ratePerMs(anchors: Anchor[]): number {
  validateAnchors(anchors);
  const prev = anchors[anchors.length - 2];
  const last = anchors[anchors.length - 1];
  const deltaTHB = (last.debtMTHB - prev.debtMTHB) * MTHB;
  return deltaTHB / (anchorEndMs(last) - anchorEndMs(prev));
}

/** THB per second — display convenience. */
export function perSecondRate(anchors: Anchor[]): number {
  return ratePerMs(anchors) * 1000;
}

/** Extrapolated debt in THB at instant tMs (linear from the latest anchor). */
export function valueAt(anchors: Anchor[], tMs: number): number {
  validateAnchors(anchors);
  const last = anchors[anchors.length - 1];
  return last.debtMTHB * MTHB + ratePerMs(anchors) * (tMs - anchorEndMs(last));
}

export function perCapita(valueTHB: number, population: number): number {
  if (!(population > 0)) throw new Error('population must be positive');
  return valueTHB / population;
}

/** "16,308,809,000,000" — integer baht, comma-grouped, no locale dependence. */
export function formatBaht(value: number): string {
  const truncated = Math.trunc(value);
  const sign = truncated < 0 ? '−' : '';
  const digits = Math.abs(truncated).toFixed(0);
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** "+256 ฿/วินาที" / "−627 ฿/วินาที" / "0 ฿/วินาที" (U+2212 minus). */
export function formatSignedRatePerSecond(ratePerSecond: number): string {
  const rounded = Math.round(ratePerSecond);
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : '';
  return `${sign}${formatBaht(Math.abs(rounded))} ฿/วินาที`;
}

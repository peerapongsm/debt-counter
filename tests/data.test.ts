import { describe, expect, it } from 'vitest';
import anchorsFile from '@/data/anchors.json';
import populationFile from '@/data/population.json';
import { validateAnchors } from '@/lib/rate';

// Pins values transcribed live from BOT on 2026-07-02 (see SPEC §2
// correction note). If a refresh changes history, that must be a conscious,
// reviewed edit here too — never an accident.
describe('data/anchors.json', () => {
  it('has at least 8 quarters', () => {
    expect(anchorsFile.anchors.length).toBeGreaterThanOrEqual(8);
  });
  it('is sorted and valid', () => {
    expect(() => validateAnchors(anchorsFile.anchors)).not.toThrow();
  });
  it('pins the live-verified anchors (Q2/2568, Q4/2567)', () => {
    const byQuarter = Object.fromEntries(anchorsFile.anchors.map((a) => [a.quarter, a]));
    expect(byQuarter['Q2/2568']).toMatchObject({ debtMTHB: 16308809, pctGDP: 86.3, endDate: '2025-06-30' });
    expect(byQuarter['Q4/2567']).toMatchObject({ debtMTHB: 16425623, pctGDP: 87.9, endDate: '2024-12-31' });
  });
  it('cites its source', () => {
    expect(anchorsFile.sourceUrl).toContain('app.bot.or.th');
    expect(anchorsFile.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('data/population.json', () => {
  it('pins the DOPA population as of 2025-12-31', () => {
    expect(populationFile.population).toBe(65809011);
    expect(populationFile.asOf).toBe('2025-12-31');
  });
  it('cites its source', () => {
    expect(populationFile.source).toContain('DOPA');
    expect(populationFile.sourceUrl).toContain('dopa.go.th');
  });
});

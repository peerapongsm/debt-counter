# SPEC — หนี้ครัวเรือนสด (Live Household Debt Counter)

Status: **draft for review** (2026-07-02). Derived from `docs/STARTER.md`. Decisions marked ⚖️ are made-by-default and open to veto before implementation.

## 1. What we're building

A single static page at `https://peerapongsm.github.io/debt-counter/` showing Thailand's household debt as a live-ticking number in baht, plus "ส่วนของคุณ" (per-capita share), extrapolated from real Bank of Thailand quarterly anchors. The counter can and will tick **down** when the derived rate is negative — that is a feature, displayed honestly.

Action step: a styled button linking to คลายหนี้ (https://peerapongsm.github.io/klai-nee/) for people stressed by their share.

## 2. Data model (static, baked at build time)

No runtime API calls. Two JSON files under `data/`, transcribed from real sources by a dev-time script, each field cited.

### `data/anchors.json`
```json
{
  "source": "ธนาคารแห่งประเทศไทย — เงินให้กู้ยืมแก่ภาคครัวเรือน (BOTWEBSTAT reportID=985)",
  "sourceUrl": "https://app.bot.or.th/BTWS_STAT/statistics/BOTWEBSTAT.aspx?reportID=985",
  "fetchedAt": "2026-07-02",
  "unit": "million THB",
  "anchors": [
    { "quarter": "Q3/2568", "endDate": "2025-09-30", "debtMTHB": 0, "pctGDP": 0 },
    { "quarter": "Q4/2568", "endDate": "2025-12-31", "debtMTHB": 16443669, "pctGDP": 86.7 }
  ]
}
```
- Transcribe **at least the last 8 quarters** (more is fine; series exists from Q1/2555) so the chart/context and rate derivation have real history.
- All values must be fetched from the live BOT table and transcribed — **never estimated**.
- **Correction (2026-07-02, implementation):** the starter's "verified" anchors (Q4/2568 = 16,443,669; Q4/2567 = 16,435,588) do **not** match the live table. As fetched via `scripts/fetch-bot.mjs` on 2026-07-02, the latest published quarter is **Q2/2568 = 16,308,809 ล้านบาท (86.3% GDP)** and Q4/2567 reads **16,425,623 (87.9%, revised "r")**. The live source wins; the sanity test pins the live-fetched values. Both QoQ and YoY deltas are currently negative — the counter ticks **down**.
- Buddhist-era quarters map to calendar quarter end dates (Q4/2568 → 2025-12-31).

### `data/population.json`
Official DOPA registered-population figure (~66M), with source URL and as-of date. Transcribed, cited, never guessed.

### Dev-time fetch script — `scripts/fetch-bot.mjs`
Node script (run manually, never at runtime/CI-build) that pulls the BOT series and prints/updates `anchors.json`. Must send full Chrome User-Agent + Referer/Origin headers (Thai gov WAF). Output is reviewed by a human before commit.

## 3. Rate math (the TDD'd core — `lib/rate.ts`, pure functions)

- **Baseline:** the latest anchor `A_n` (value `V_n` at quarter-end instant `t_n`, interpreted as 23:59:59.999 Asia/Bangkok of `endDate`).
- ⚖️ **Rate = latest quarter-over-quarter delta:** `r = (V_n − V_{n−1}) / (t_n − t_{n−1})` in THB/ms. Rationale: the counter extrapolates *from* the latest anchor, so the most recently observed pace is the honest choice; QoQ can be negative → counter ticks down. YoY (+256 ฿/s currently) is shown as context text, not used for ticking.
- **Live value:** `V(t) = V_n + r × (t − t_n)`, computed from the clock every frame — never by accumulating increments (drift-free, tab-switch safe).
- **Per-capita:** `V(t) / population`.
- All functions take anchors/timestamps as arguments (no `Date.now()` inside the lib) so they're deterministic and testable.
- Guard rails: throw on fewer than 2 anchors, unsorted anchors, or non-positive population.

## 4. Page design (single page, Thai-first)

Order top to bottom:

1. **Headline** — «หนี้ครัวเรือนไทยตอนนี้» + a one-line honesty note when rate ≤ 0, e.g. «ตอนนี้หนี้กำลัง *ลดลง* จริง ๆ» — direction is stated, not hidden.
2. **The counter** — full baht figure (e.g. `16,443,669,xxx,xxx ฿`), Thai digit grouping, tabular-nums monospace so digits don't jitter. Updates via `requestAnimationFrame` (throttled ~10 fps). Color/arrow indicates direction (up = rising, down = falling) with a text label too (not color-only, a11y).
3. **ส่วนของคุณ** card — per-capita share (≈ 249,000 ฿/คน), population figure + DOPA citation.
4. **Context strip** — rate per second (signed), % of GDP from latest anchor, YoY change, as-of quarter. Small sparkline/bar of the transcribed quarters is a nice-to-have, not required for v1.
5. **Action** — styled `<button>`: «เครียดเรื่องหนี้? ลองคลายหนี้» → klai-nee URL. ⚖️ Share button: Web Share API with clipboard fallback («แชร์ตัวเลขนี้»), sharing the page URL + current figure text. Static OG image baked at build (no dynamic image service — $0 rule).
6. **Sources footer** — BOT table name + reportID + link, DOPA link, fetched-at date, disclaimer that the live figure is a linear extrapolation between official quarterly releases.

All interactive elements are styled buttons (background + rounded) — never naked links. Use the frontend-design skill during UI implementation.

## 5. Stack & deployment (house rules)

- Next.js (App Router, TypeScript) with `output: 'export'`, `basePath: '/debt-counter'`, `trailingSlash: true`, `.nojekyll` in `public/`.
- Vitest for `lib/` (TDD). No test runner needed for UI beyond a render smoke test.
- Umami snippet in `<head>`, website id `3f09453d-0b39-443e-8845-5e65611cc58a`.
- GitHub Actions → GitHub Pages; **`npm install`, not `npm ci`** (Windows lockfile / linux optional-deps gotcha).
- No PWA/service worker in v1 (avoids the stale-SW chunk-404 class entirely).
- SSR/export safety: the statically exported HTML shows the latest anchor value; the client hydrates and starts ticking (`suppressHydrationWarning` on the digits or mount-gate the live value).

## 6. Out of scope (v1)

- Live API calls, auto-refreshing data pipelines, scheduled CI data updates (data refresh = manual script run + reviewed commit).
- Dynamic OG/share-image generation.
- Historical chart beyond a simple static sparkline (nice-to-have).

## 7. Definition of Done

1. Page live on GitHub Pages, counter ticking (in the correct direction), sources cited on-page, Umami present.
2. Vitest suite green; core math has tests written *first*.
3. Verified live in a real browser (not just build success).
4. Armory ritual: in `armory/projects.json` find entry by **slug `debt-counter`** (never by id), set `status: "done"`, fill `url`/`repo`, mark phases done, push, verify card live.

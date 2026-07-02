# TDD PLAN — debt-counter

Execution order for implementation. Each task is bite-sized, has a done-check, and the core math tasks are strictly test-first. Spec: `docs/SPEC.md`.

## Phase 0 — Scaffold

**T0.1 — Project scaffold.** Next.js (App Router, TS), Vitest wired up, `next.config` with `output: 'export'`, `basePath: '/debt-counter'`, `trailingSlash: true`; `public/.nojekyll`. ✅ `npm run build` produces `out/`, `npm test` runs (0 tests OK).

## Phase 1 — Data (real numbers only)

**T1.1 — Fetch script.** `scripts/fetch-bot.mjs` pulls BOTWEBSTAT reportID=985 with Chrome UA + Referer/Origin headers, prints the quarterly series as JSON. Run it manually; if the WAF still blocks from CI/cloud, transcribe by hand from the two already-verified anchors plus whatever the script can reach — never invent intermediate quarters. ✅ script output reviewed by a human.

**T1.2 — `data/anchors.json`.** ≥ last 8 quarters transcribed with source URL, fetchedAt, unit. Must include the verified Q4/2567 = 16,435,588 and Q4/2568 = 16,443,669 (ล้านบาท). ✅ JSON validates against the shape in SPEC §2; a Vitest sanity test asserts the two verified values are present and untouched.

**T1.3 — `data/population.json`.** DOPA registered population with source URL + as-of date. ✅ cited, reviewed.

## Phase 2 — Core math (test-first, pure lib)

For each: write the failing tests, then the implementation.

**T2.1 — `lib/rate.ts`: anchor parsing/validation.** Tests: rejects <2 anchors, rejects unsorted/duplicate quarters, maps `endDate` → epoch ms at 23:59:59.999 Asia/Bangkok (fixed +07:00 offset, no DST).

**T2.2 — `perSecondRate(anchors)`.** Tests: QoQ delta of last two anchors ÷ elapsed ms; **negative delta → negative rate** (use a real negative quarter from the transcribed series as the fixture if one exists, otherwise a synthetic pair clearly labeled test-only); units = THB/ms with a THB/s convenience.

**T2.3 — `valueAt(anchors, tMs)`.** Tests: at `t = t_n` returns exactly `V_n` (converted ล้านบาท → บาท); linear beyond; works with negative rate (value below anchor); `t` before `t_n` extrapolates backward consistently.

**T2.4 — `perCapita(valueTHB, population)`.** Tests: division, throws on population ≤ 0.

**T2.5 — `formatBaht(v)` / `formatSignedRate(r)`.** Tests: Thai grouping (`16,443,669,000,000`), no decimals on the big counter, signed rate string per second (`+256 ฿/วินาที` / `−98 ฿/วินาที`), rounding rules pinned.

✅ Phase gate: `npm test` green, `lib/` has no imports from React/Next and no `Date.now()`.

## Phase 3 — UI (frontend-design skill; styled buttons only)

**T3.1 — `<Counter>` client component.** rAF loop throttled ~10 fps, value from `valueAt(anchors, now)` (clock-derived, no accumulation), tabular-nums, direction arrow + text label. Export-safe: server HTML renders the latest anchor value; hydration starts the tick. ✅ render smoke test + manual eyeball.

**T3.2 — Page layout.** Headline (+ «กำลังลดลง» note when rate ≤ 0), counter, ส่วนของคุณ card, context strip (rate/s, %GDP, YoY, as-of quarter), sources footer with disclaimer (SPEC §4). ✅ all numbers on the page trace to `data/*.json`.

**T3.3 — Action buttons.** คลายหนี้ button → https://peerapongsm.github.io/klai-nee/; share button (Web Share API, clipboard fallback). Both real styled `<button>`s. ✅ tap targets ≥ 44px, keyboard focusable.

**T3.4 — Meta.** Thai `lang`, title/description, static OG image in `public/`, Umami snippet (`3f09453d-0b39-443e-8845-5e65611cc58a`) in `<head>`. ✅ snippet visible in exported HTML.

## Phase 4 — Ship

**T4.1 — Pages workflow.** `.github/workflows/deploy.yml`: `npm install` (NOT `npm ci`) → `npm test` → `next build` → deploy `out/` to Pages. ✅ green run, site live.

**T4.2 — Live verification.** Open the real URL in a browser: counter ticks, direction correct vs the transcribed data, sources clickable, Umami request fires, mobile viewport sane. ✅ screenshot in PR/notes.

**T4.3 — Armory ritual.** In armory `projects.json` find by **slug `debt-counter`**, set status/url/repo/phases, push, verify card live on the armory page. ✅ card visible.

## Task → phase mapping (STARTER phases)

- STARTER phase 1 (data + rate) = Phases 1–2
- STARTER phase 2 (page + share) = Phase 3
- STARTER phase 3 (คลายหนี้ link) = T3.3 (folded into v1)

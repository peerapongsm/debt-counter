# หนี้ครัวเรือนสด (Live Household Debt Counter) — Project Starter

**Status: idea + data verified GREEN (2026-07-02). No spec/plan yet — do NOT start coding before a spec exists.**

Part of the project-365 "year of building" body of work (idea #16 in the root backlog).
Armory id is assigned at ship time — always read the armory `projects.json` by SLUG `debt-counter`, never by a remembered id (ids get renumbered by parallel sessions).

## Concept (from backlog entry)

- **Issue:** หนี้ครัวเรือนไทยเป็นตัวเลขระดับล้านล้านที่ไม่มีใครรู้สึกอะไรกับมัน เพราะมันใหญ่เกินจินตนาการ
- **Solves:** หน้าเดียว ตัวเลขหนี้ครัวเรือนไทยวิ่งขึ้นแบบเรียลไทม์ พร้อม "ส่วนของคุณ" ต่อหัว อ้างอิงสถิติธนาคารแห่งประเทศไทยและ NSO
- **Medium:** web · **Track:** live · **Tags:** viral, finance, debt, data, thai, bot
- **Planned phases:**
  1. Pull BOT household debt-to-GDP series + NSO debt figures, derive per-second growth rate
  2. Single-page ticking counter + per-capita share + share card
  3. Link quietly into คลายหนี้ as the action step

## Verified data (real API calls, 2026-07-02)

- **BOT "เงินให้กู้ยืมแก่ภาคครัวเรือน"** — quarterly, public, no key:
  - Q4/2568 = **16,443,669 ล้านบาท (86.7% of GDP)**
  - Q4/2567 = **16,435,588 ล้านบาท (88.0% of GDP)**
  - Source table: `app.bot.or.th` BOTWEBSTAT **reportID=985**, series available from Q1/2555.
- Approach: transcribe quarterly anchors into static JSON, combine with DOPA population (~66M) → derive per-second growth rate + per-capita share. No live API dependency at runtime.
- Thai gov/BOT endpoints may WAF bare curl: retry with full Chrome User-Agent + `Referer` (+`Origin`) headers before declaring anything blocked or geo-fenced.

## Honesty constraint (design-critical)

Household debt growth is currently **~FLAT (+0.05% YoY ≈ +256 ฿/second)** and **some quarters are NEGATIVE** → the counter may legitimately tick **down**. The design must embrace this: a ticker that runs in both directions is *more* credible, not a bug. Derive the rate strictly from real anchor deltas, never fabricate a dramatic growth rate. Show the source and as-of date prominently.

## Cross-link (phase 3)

Action step for people stressed by their own share: link into **คลายหนี้** — https://peerapongsm.github.io/klai-nee/ (existing project-365 debt-stress tool with referral directory: คลินิกแก้หนี้ 1213 etc.).

## House rules (project-365, non-negotiable)

- **$0 runtime.** Likely stack: Next.js static export (`output: 'export'`, `basePath: '/debt-counter'`, `trailingSlash: true`, `.nojekyll`) on GitHub Pages via Actions workflow. Use `npm install` (not `npm ci`) in CI — Windows-generated lockfiles omit linux optional deps.
- **Umami analytics** snippet in `<head>`, website id `3f09453d-0b39-443e-8845-5e65611cc58a`.
- **UI: styled `<button>` elements (background + rounded), never naked links.** Use the frontend-design skill for UI tasks.
- If PWA/service worker: HTML navigations must be **network-first** (never cache-first the shell on a hash-chunked static export — stale-SW chunk-404 lesson), bump the cache name on every SW change.
- No fabricated data. Cite sources on the page. Disclaimers where relevant.
- TDD the core math as pure libs (e.g. `lib/rate.ts`: anchors → per-second rate; per-capita share) with Vitest; keep I/O thin.

## Workflow expected

1. Brainstorm + grill the design with the user → written spec in `docs/`.
2. Written TDD plan (bite-sized tasks) → subagent-driven execution.
3. Verify live before calling anything done.

## Definition of Done (armory ritual — MANDATORY)

The project is NOT finished until the Armory is updated:
1. In the armory repo (github.com/peerapongsm/armory), edit `projects.json` — find the entry by **slug `debt-counter`**, set `status: "done"`, fill `url`/`repo`, mark `phases[].done`.
2. Web project → Umami snippet must be embedded.
3. Commit + push armory → GitHub Pages rebuild → verify the card is live.

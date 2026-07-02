# หนี้ครัวเรือนสด (Live Household Debt Counter)

Single-page live-ticking counter of Thai household debt with your per-capita share, derived from official BOT quarterly statistics. Right now the number is legitimately **falling** — the counter ticks down, and that honesty is the point.

**Live:** https://peerapongsm.github.io/debt-counter/

- Docs: [`docs/STARTER.md`](docs/STARTER.md) (brief) · [`docs/SPEC.md`](docs/SPEC.md) (design) · [`docs/TDD_PLAN.md`](docs/TDD_PLAN.md) (plan)
- Data: static-baked in [`data/`](data/) — BOT เงินให้กู้ยืมแก่ภาคครัวเรือน (reportID=985) + DOPA population, transcribed with `node scripts/fetch-bot.mjs` and reviewed by hand. No runtime API calls, no fabricated numbers.
- Math: pure, tested lib ([`lib/rate.ts`](lib/rate.ts)) — latest quarter-over-quarter delta → per-second rate, linear extrapolation from the latest anchor.

## Develop

```bash
npm install
npm test        # Vitest — core math + data sanity pins
npm run dev     # local dev
npm run build   # static export to out/ (basePath /debt-counter)
```

### Refreshing data (quarterly)

```bash
node scripts/fetch-bot.mjs --from Q1/2567 --to Q4/2569
```

Review the output against the BOT website, update `data/anchors.json`, update the pinned values in `tests/data.test.ts` consciously, commit.

Part of [the Armory](https://peerapongsm.github.io/armory/) — a year of building.

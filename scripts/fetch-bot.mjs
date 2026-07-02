#!/usr/bin/env node
/**
 * Dev-time transcription helper for BOT BOTWEBSTAT reportID=985
 * ("เงินให้กู้ยืมแก่ภาคครัวเรือน", quarterly). Run manually, review the
 * output by eye against the website, then commit into data/anchors.json.
 * Never run at build/runtime — the site must stay static.
 *
 * Usage: node scripts/fetch-bot.mjs --from Q1/2567 --to Q4/2568
 * Quarters are Buddhist-era as shown on the BOT site. The table serves at
 * most ~6 quarter columns per request; run multiple windows and merge.
 */

const URL = 'https://app.bot.or.th/BTWS_STAT/statistics/BOTWEBSTAT.aspx?reportID=985&language=TH';
// Thai gov WAF rejects bare curl/fetch UAs — send a full browser identity.
const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Referer: URL,
  Origin: 'https://app.bot.or.th',
};

const QUARTER_VALUE = { 1: 'xxxx03xx', 2: 'xxxx06xx', 3: 'xxxx09xx', 4: 'xxxx12xx' };
// Quarter-end month/day per quarter number (calendar quarters).
const QUARTER_END = { 1: '03-31', 2: '06-30', 3: '09-30', 4: '12-31' };

function parseQuarterArg(s) {
  const m = /^Q([1-4])\/(25\d\d)$/.exec(s);
  if (!m) throw new Error(`bad quarter "${s}" — expected e.g. Q4/2567`);
  return { q: Number(m[1]), beYear: Number(m[2]), ceYear: Number(m[2]) - 543 };
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

function hidden(html, name) {
  const m = html.match(new RegExp(`name="${name}"[^>]*value="([^"]*)"`));
  return m ? m[1] : '';
}

function stripTags(s) {
  return s
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function parseTable(html) {
  const tables = html.match(/<table[^>]*>[\s\S]*?<\/table>/g) ?? [];
  const dataTable = tables.find(
    (t) => t.includes('เงินให้กู้ยืมแก่ภาคครัวเรือน') && /Q[1-4]\/25\d\d/.test(t),
  );
  if (!dataTable) throw new Error('data table not found in response');
  const rows = [...dataTable.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) =>
    [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => stripTags(c[1])),
  );
  const header = rows[0];
  const quarters = header
    .map((h) => /Q([1-4])\/(25\d\d)/.exec(h))
    .map((m, idx) => (m ? { idx, q: Number(m[1]), beYear: Number(m[2]) } : null))
    .filter(Boolean);
  const totalRow = rows.find((r) => r[1] === 'รวม');
  const gdpRow = rows.find((r) => (r[1] ?? '').startsWith('เงินให้กู้ยืมแก่ภาคครัวเรือนต่อ GDP (%)'));
  if (!totalRow || !gdpRow) throw new Error('total/GDP rows not found');
  return quarters.map(({ idx, q, beYear }) => ({
    quarter: `Q${q}/${beYear}`,
    endDate: `${beYear - 543}-${QUARTER_END[q]}`,
    debtMTHB: Number(totalRow[idx].replace(/,/g, '')),
    pctGDP: Number(gdpRow[idx]),
  }));
}

async function main() {
  const from = parseQuarterArg(arg('from', 'Q1/2567'));
  const to = parseQuarterArg(arg('to', 'Q4/2568'));

  const res1 = await fetch(URL, { headers: HEADERS });
  if (!res1.ok) throw new Error(`GET ${res1.status}`);
  const cookies = (res1.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ');
  const page = await res1.text();

  const form = new URLSearchParams({
    __EVENTTARGET: '',
    __EVENTARGUMENT: '',
    __LASTFOCUS: '',
    __VIEWSTATE: hidden(page, '__VIEWSTATE'),
    __VIEWSTATEGENERATOR: hidden(page, '__VIEWSTATEGENERATOR'),
    __EVENTVALIDATION: hidden(page, '__EVENTVALIDATION'),
    drpPeriod: 'QTR',
    drpFromQuarter: QUARTER_VALUE[from.q],
    drpFromYear: `${from.ceYear}xxxx`,
    drpToQuarter: QUARTER_VALUE[to.q],
    drpToYear: `${to.ceYear}xxxx`,
    btnSubmit: 'Submit',
  });

  const res2 = await fetch(URL, {
    method: 'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookies },
    body: form.toString(),
  });
  if (!res2.ok) throw new Error(`POST ${res2.status}`);
  const anchors = parseTable(await res2.text()).sort((a, b) =>
    a.endDate.localeCompare(b.endDate),
  );
  console.log(JSON.stringify(anchors, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

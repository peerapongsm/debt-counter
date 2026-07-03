import anchorsFile from '@/data/anchors.json';
import populationFile from '@/data/population.json';
import LiveDebt from '@/components/LiveDebt';
import ShareButton from '@/components/ShareButton';
import {
  formatSignedRatePerSecond,
  perSecondRate,
  validateAnchors,
  type Anchor,
} from '@/lib/rate';

const anchors: Anchor[] = validateAnchors(anchorsFile.anchors);
const population = populationFile.population;

export default function Page() {
  const latest = anchors[anchors.length - 1];
  const yearBack = anchors.find(
    (a) => a.quarter === latest.quarter.replace(/\d{4}$/, (y) => String(Number(y) - 1)),
  );
  const rate = perSecondRate(anchors);
  const yoyPct = yearBack
    ? ((latest.debtMTHB - yearBack.debtMTHB) / yearBack.debtMTHB) * 100
    : null;

  return (
    <main>
      <header>
        <h1>หนี้ครัวเรือนไทยตอนนี้</h1>
        {rate <= 0 && (
          <p className="honesty-note callout">
            ใช่ คุณอ่านไม่ผิด — ตัวเลขกำลัง<strong>ลดลง</strong>จริง ๆ
            ไตรมาสล่าสุดหนี้ครัวเรือนไทยหดตัว ตัวนับนี้จึงวิ่งถอยหลัง
          </p>
        )}
      </header>

      <LiveDebt anchors={anchors} population={population} />

      <section className="context">
        <dl>
          <div>
            <dt>อัตราตอนนี้</dt>
            <dd>{formatSignedRatePerSecond(rate)}</dd>
          </div>
          <div>
            <dt>ต่อ GDP</dt>
            <dd>{latest.pctGDP}%</dd>
          </div>
          {yoyPct !== null && (
            <div>
              <dt>เทียบปีก่อน (YoY)</dt>
              <dd>
                {yoyPct >= 0 ? '+' : '−'}
                {Math.abs(yoyPct).toFixed(2)}%
              </dd>
            </div>
          )}
          <div>
            <dt>ข้อมูลล่าสุด</dt>
            <dd>{latest.quarter}</dd>
          </div>
        </dl>
      </section>

      <section className="actions">
        <a
          className="btn btn-primary"
          href="https://klai-nee.peerapongsm.dev"
          data-umami-event="klai-nee-click"
        >
          เครียดเรื่องหนี้? ลอง คลายหนี้ →
        </a>
        <ShareButton anchors={anchors} population={population} />
      </section>

      <footer>
        <div className="footer-card">
          <p className="disclaimer">
            ตัวเลขที่วิ่งคือการประมาณเชิงเส้นจากข้อมูลรายไตรมาสล่าสุดของธนาคารแห่งประเทศไทย
            (อัตราจากผลต่างไตรมาส {anchors[anchors.length - 2].quarter} → {latest.quarter})
            ไม่ใช่ยอดหนี้จริงวินาทีต่อวินาที · ธปท. เผยแพร่ข้อมูลใหม่ทุกไตรมาส
          </p>
          <div className="sources">
            <a className="btn btn-ghost" href={anchorsFile.sourceUrl}>
              ที่มา: ธปท. — เงินให้กู้ยืมแก่ภาคครัวเรือน
            </a>
            <a className="btn btn-ghost" href={populationFile.sourceUrl}>
              ที่มา: กรมการปกครอง — สถิติประชากร
            </a>
          </div>
        </div>
        <p className="muted">
          ข้อมูลถอดจากต้นทางเมื่อ {anchorsFile.fetchedAt} · โปรเจกต์ #16 ใน project-365
        </p>
      </footer>
    </main>
  );
}

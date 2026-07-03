'use client';

import { useEffect, useState } from 'react';
import {
  formatBaht,
  perCapita,
  perSecondRate,
  valueAt,
  type Anchor,
} from '@/lib/rate';

const TICK_MS = 100; // ~10 fps — smooth enough, cheap enough

export default function LiveDebt({
  anchors,
  population,
}: {
  anchors: Anchor[];
  population: number;
}) {
  // Server/export renders the latest anchor value; ticking starts after mount
  // so hydration always matches.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      if (t - last >= TICK_MS) {
        last = t;
        setNow(Date.now());
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const latest = anchors[anchors.length - 1];
  const value = now === null ? latest.debtMTHB * 1e6 : valueAt(anchors, now);
  const rate = perSecondRate(anchors);
  const falling = rate < 0;
  const share = perCapita(value, population);

  return (
    <section className="live hero-card">
      <p className={`direction ${falling ? 'falling' : 'rising'}`} role="status">
        <span aria-hidden="true">{falling ? '▼' : '▲'}</span>{' '}
        {falling ? 'กำลังลดลง' : 'กำลังเพิ่มขึ้น'}
      </p>
      <p className={`counter ${falling ? 'falling' : 'rising'}`} suppressHydrationWarning>
        {formatBaht(value)} <span className="unit">บาท</span>
      </p>
      <div className="card">
        <h2>ส่วนของคุณ</h2>
        <p className="per-capita" suppressHydrationWarning>
          ≈ {formatBaht(share)} <span className="unit">บาท/คน</span>
        </p>
        <p className="muted">
          หารด้วยประชากรไทย {formatBaht(population)} คน (ทะเบียนราษฎร ณ 31 ธ.ค. 2568)
        </p>
      </div>
    </section>
  );
}

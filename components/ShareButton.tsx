'use client';

import { useState } from 'react';
import { formatBaht, perCapita, valueAt, type Anchor } from '@/lib/rate';

export default function ShareButton({
  anchors,
  population,
}: {
  anchors: Anchor[];
  population: number;
}) {
  const [copied, setCopied] = useState(false);

  async function onShare() {
    const now = Date.now();
    const value = valueAt(anchors, now);
    const text = `หนี้ครัวเรือนไทยตอนนี้ ≈ ${formatBaht(value)} บาท — ส่วนของคุณ ≈ ${formatBaht(perCapita(value, population))} บาท`;
    const url = 'https://peerapongsm.github.io/debt-counter/';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'หนี้ครัวเรือนสด', text, url });
        return;
      } catch {
        // user cancelled — fall through to clipboard? No: cancel means stop.
        return;
      }
    }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <button type="button" className="btn btn-secondary" onClick={onShare}>
      {copied ? 'คัดลอกแล้ว ✓' : 'แชร์ตัวเลขนี้'}
    </button>
  );
}

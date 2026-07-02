import type { Metadata } from 'next';
import './globals.css';

const SITE_URL = 'https://peerapongsm.github.io/debt-counter/';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'หนี้ครัวเรือนสด — Live Household Debt Counter',
  description:
    'หนี้ครัวเรือนไทยแบบเรียลไทม์ พร้อมส่วนของคุณต่อหัว อ้างอิงข้อมูลธนาคารแห่งประเทศไทยและกรมการปกครอง',
  openGraph: {
    title: 'หนี้ครัวเรือนสด — ตอนนี้หนี้ครัวเรือนไทยเท่าไหร่?',
    description:
      'ตัวนับหนี้ครัวเรือนไทยวิ่งสด ๆ พร้อมส่วนของคุณต่อหัว (และใช่ ตอนนี้มันวิ่งถอยหลัง)',
    url: SITE_URL,
    images: ['/og.png'],
    locale: 'th_TH',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <head>
        <script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="3f09453d-0b39-443e-8845-5e65611cc58a"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

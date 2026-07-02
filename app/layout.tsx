import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';

export const metadata: Metadata = {
  title: 'หนี้ครัวเรือนสด — Live Household Debt Counter',
  description:
    'หนี้ครัวเรือนไทยแบบเรียลไทม์ พร้อมส่วนของคุณต่อหัว อ้างอิงสถิติธนาคารแห่งประเทศไทย',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <head>
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="3f09453d-0b39-443e-8845-5e65611cc58a"
          strategy="afterInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

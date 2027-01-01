import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const ALAMAT = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(ALAMAT),
  title: { default: 'Hi-Clean | Pengepul datang tiap minggu, berapa pun isinya', template: '%s | Hi-Clean' },
  description: 'Hi-Clean memasang satu hari jemput barang bekas yang tetap untuk setiap gang. Tandai barangmu, taruh di depan rumah, terima uang tunai dan notanya.',
  applicationName: 'Hi-Clean',
  openGraph: { type: 'website', locale: 'id_ID', siteName: 'Hi-Clean' },
};

export const viewport: Viewport = { themeColor: '#0f5c42', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function TataLetak({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

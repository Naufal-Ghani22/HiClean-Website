import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { rambu, sans } from './huruf';

const ALAMAT = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000';

const ORGANISASI_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'ECOVA (PT Ecova Lingkungan Nusantara)',
  url: ALAMAT,
  email: 'halo@ecova.id',
  description: 'Platform penjemputan barang bekas terjadwal per gang dengan pencatatan timbangan transparan untuk warga, pengepul, dan pengelola wilayah.',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'ID',
  },
};

export const metadata: Metadata = {
  metadataBase: new URL(ALAMAT),
  title: { default: 'ECOVA | Pengepul datang tiap minggu, berapa pun isinya', template: '%s | ECOVA' },
  description: 'ECOVA memasang satu hari jemput barang bekas yang tetap untuk setiap gang. Tandai barangmu, taruh di depan rumah, terima uang tunai dan notanya.',
  applicationName: 'ECOVA',
  twitter: { card: 'summary_large_image' },
  openGraph: { type: 'website', locale: 'id_ID', siteName: 'ECOVA' },
};

export const viewport: Viewport = { themeColor: '#0f5c42', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function TataLetak({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${rambu.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANISASI_LD) }} />
        {children}
      </body>
    </html>
  );
}

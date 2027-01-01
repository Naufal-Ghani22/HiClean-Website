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

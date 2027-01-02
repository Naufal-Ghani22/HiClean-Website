import type { NextConfig } from 'next';

const keamanan = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(self)' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

const konfigurasi: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // PGlite memuat berkas WASM sendiri, jadi jangan ikut dibundel.
  serverExternalPackages: ['@electric-sql/pglite'],
  experimental: { optimizePackageImports: ['@phosphor-icons/react'] },
  // Dua halaman lama isinya sudah menyatu di halaman depan.
  async redirects() {
    return [{ source: '/cara-kerja', destination: '/#cara-kerja', permanent: false }, { source: '/keunggulan', destination: '/#aplikasi', permanent: false }];
  },
  async headers() {
    return [{ source: '/:path*', headers: keamanan }];
  },
};

export default konfigurasi;

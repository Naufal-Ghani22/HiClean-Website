import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Hi-Clean', short_name: 'Hi-Clean', lang: 'id', start_url: '/masuk', display: 'standalone',
    description: 'Penjemputan barang bekas rutin mingguan per gang',
    background_color: '#f2f7f4', theme_color: '#0f5c42',
    icons: [
      { src: '/ikon/ikon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/ikon/ikon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/ikon/ikon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

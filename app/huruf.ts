import localFont from 'next/font/local';

/** Dimuat lebih dulu dan ukuran huruf penggantinya disamakan, jadi halaman tidak bergeser saat hurufnya datang. */
export const sans = localFont({ src: '../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2', weight: '200 800', variable: '--huruf-sans', display: 'swap' });
export const rambu = localFont({ src: '../node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2', weight: '100 900', variable: '--huruf-rambu', display: 'swap' });

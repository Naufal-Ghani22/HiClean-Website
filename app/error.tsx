'use client';
import { useEffect } from 'react';
import { tombol } from '@/komponen/dasar/gaya';

export default function Galat({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-[520px]">
        <h1 className="text-[clamp(30px,5vw,44px)]">Halaman ini gagal dimuat</h1>
        <p className="mt-3 text-[18px] text-abu">Datamu aman. Periksa sambungan internet, lalu muat ulang.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className={tombol('utama')}>Muat ulang</button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- muat penuh supaya keadaannya bersih */}
          <a href="/" className={tombol('lembut')}>Halaman muka</a>
        </div>
      </div>
    </main>
  );
}

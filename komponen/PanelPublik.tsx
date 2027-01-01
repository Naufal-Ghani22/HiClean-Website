import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from './dasar/Logo';

/** Halaman dua sisi untuk masuk dan mendaftar: formulir di kiri, gambaran gang di kanan. */
export function PanelPublik({ judul, keterangan, children, sisi }: { judul: string; keterangan?: ReactNode; children: ReactNode; sisi: ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col bg-white px-5 py-7 sm:px-12 lg:px-16">
        <Link href="/" className="self-start" aria-label="Halaman muka Hi-Clean"><Logo className="h-9" /></Link>
        <div className="my-auto w-full max-w-[440px] py-10">
          <h1 className="text-[clamp(36px,4.6vw,50px)]">{judul}</h1>
          {keterangan && <p className="mt-3 text-[17px] text-abu">{keterangan}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <aside className="order-first flex flex-col bg-hutan text-white max-lg:hidden lg:order-none">{sisi}</aside>
    </main>
  );
}

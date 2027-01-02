import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from './dasar/Logo';

/** Halaman dua sisi untuk masuk dan mendaftar: denah gang di kiri, formulir di kanan. */
export function PanelPublik({ judul, keterangan, children, sisi }: { judul: string; keterangan?: ReactNode; children: ReactNode; sisi: ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="gradasi-hutan text-white max-lg:hidden">{sisi}</aside>
      <div className="flex flex-col bg-white px-5 py-7 sm:px-12 lg:px-20">
        <Link href="/" className="self-start" aria-label="Beranda ECOVA"><Logo className="h-9" /></Link>
        <div className="my-auto w-full max-w-[440px] py-10 max-lg:mx-auto">
          <h1 className="text-[clamp(38px,5vw,52px)]">{judul}</h1>
          {keterangan && <p className="mt-3 text-[17px] text-abu">{keterangan}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}

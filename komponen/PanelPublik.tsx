import { ArrowLeft } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from './dasar/Logo';

/** Halaman dua sisi untuk masuk dan mendaftar: visual di kiri, formulir di kanan. */
export function PanelPublik({ judul, keterangan, children, sisi }: { judul: string; keterangan?: ReactNode; children: ReactNode; sisi: ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="flex flex-col bg-hutan text-white max-lg:hidden">{sisi}</aside>
      <div className="flex flex-col bg-white px-5 py-7 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="self-start" aria-label="Beranda ECOVA"><Logo className="h-10" /></Link>
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-garis bg-[#f4f6fa] px-4 text-[13px] font-semibold text-tinta transition-colors hover:bg-[#e8edf2]"
          >
            <ArrowLeft weight="bold" size={14} />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
        <div className="my-auto w-full max-w-[440px] py-10">
          <h1 className="text-[clamp(34px,4.4vw,46px)]">{judul}</h1>
          {keterangan && <p className="mt-3 text-[16px] leading-relaxed text-abu">{keterangan}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}

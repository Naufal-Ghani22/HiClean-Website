'use client';
import { List, X } from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '../dasar/Logo';
import { tombol } from '../dasar/gaya';

const TAUTAN = [
  { nama: 'Cara kerja', ke: '/#cara-kerja' },
  { nama: 'Aplikasinya', ke: '/#aplikasi' },
  { nama: 'Paket', ke: '/paket' },
  { nama: 'Tentang', ke: '/tentang' },
];

export function BilahAtas() {
  const [buka, setBuka] = useState(false);
  const jalur = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-garis bg-white">
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="shrink-0" aria-label="Beranda ECOVA"><Logo className="h-9" /></Link>
        <nav aria-label="Menu utama" className="hidden items-center gap-7 lg:flex">
          {TAUTAN.map((t) => <Link key={t.ke} href={t.ke} aria-current={jalur === t.ke ? 'page' : undefined} className="bergaris py-2.5 font-bold text-abu transition-colors hover:text-tinta aria-[current]:text-tinta">{t.nama}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/masuk" className={tombol('polos', 'sedang', 'max-sm:hidden')}>Masuk</Link>
          <Link href="/coba" className={tombol('utama', 'sedang')}>Coba sekarang</Link>
          <button type="button" onClick={() => setBuka((v) => !v)} aria-expanded={buka} aria-label={buka ? 'Tutup menu' : 'Buka menu'} className="-mr-2 grid size-11 place-items-center rounded-full text-hutan hover:bg-embun lg:hidden">{buka ? <X weight="bold" size={22} /> : <List weight="bold" size={22} />}</button>
        </div>
      </div>
      {buka && (
        <nav aria-label="Menu" className="absolute inset-x-0 top-full grid border-b border-garis bg-white px-5 pt-2 pb-5 lg:hidden">
          {[...TAUTAN, { nama: 'Masuk', ke: '/masuk' }, { nama: 'Daftarkan RT', ke: '/daftar/rt' }].map((t) => <Link key={t.ke} href={t.ke} onClick={() => setBuka(false)} className="flex min-h-13 items-center rounded-kecil px-3 text-[18px] font-bold hover:bg-latar">{t.nama}</Link>)}
        </nav>
      )}
    </header>
  );
}

'use client';
import { List, X } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { Logo } from '../dasar/Logo';
import { tombol } from '../dasar/gaya';

const TAUTAN = [
  { label: 'Beranda', href: '/' },
  { label: 'Cara Kerja', href: '/cara-kerja' },
  { label: 'Keunggulan', href: '/keunggulan' },
  { label: 'Paket', href: '/paket' },
  { label: 'Tentang', href: '/tentang' },
];

/** Header penuh bergaya Gani.ai dengan tombol gradasi hijau (tanpa Ajukan Demo). */
export function BilahAtas(_props?: { mengambang?: boolean }) {
  const [buka, setBuka] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-garis bg-white/95 text-tinta backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="shrink-0" aria-label="Beranda ECOVA">
          <Logo className="h-10 sm:h-11" />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {TAUTAN.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="rounded-full px-3.5 py-2 text-[14px] font-medium text-abu transition-colors hover:bg-[#eef8f2] hover:text-hutan"
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/masuk"
            className="hidden min-h-9 items-center rounded-full px-4 text-[14px] font-semibold text-hutan transition-colors hover:bg-[#eef8f2] sm:inline-flex"
          >
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="inline-flex min-h-9 items-center rounded-full bg-hutan px-4 text-[14px] font-semibold text-white transition-colors hover:bg-rimba"
          >
            Daftar Akun
          </Link>
          <button
            type="button"
            onClick={() => setBuka((v) => !v)}
            aria-expanded={buka}
            aria-label={buka ? 'Tutup menu' : 'Buka menu'}
            className="grid size-9 place-items-center rounded-full text-hutan hover:bg-[#eef8f2] lg:hidden"
          >
            {buka ? <X weight="bold" size={20} /> : <List weight="bold" size={20} />}
          </button>
        </div>
      </div>

      {buka && (
        <div className="border-t border-garis bg-white px-5 py-4 lg:hidden">
          <nav aria-label="Menu seluler" className="grid gap-1">
            {TAUTAN.map((t) => (
              <Link key={t.href} href={t.href} onClick={() => setBuka(false)} className="rounded-kecil px-3 py-2.5 text-[15px] font-semibold hover:bg-[#eef8f2]">
                {t.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-garis pt-3">
              <Link href="/masuk" onClick={() => setBuka(false)} className={tombol('lembut', 'sedang', 'flex-1')}>
                Masuk
              </Link>
              <Link href="/daftar" onClick={() => setBuka(false)} className={tombol('utama', 'sedang', 'flex-1')}>
                Daftar Akun
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

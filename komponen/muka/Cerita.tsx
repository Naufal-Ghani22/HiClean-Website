'use client';
import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { rupiah } from '@/lib/angka';
import { Denah } from '../Denah';
import { IkonBarang } from '../dasar/IkonBarang';
import type { Adegan } from '../maket/adegan';

const NOMOR = [1, 3, 5, 7, 9, 11, 13];
const AWAL = [2, 0, 0, 0, 0, 1, 0];
const ISI_NOTA = [
  { nama: 'Kardus', ikon: 'kardus', berat: '4 kg', uang: 6000 },
  { nama: 'Botol plastik', ikon: 'botol', berat: '1,5 kg', uang: 3000 },
  { nama: 'Besi', ikon: 'besi', berat: '2 kg', uang: 8000 },
];

function Langkah({ waktu, judul, children, lebar = 'lg:max-w-[420px]' }: { waktu?: string; judul: string; children: ReactNode; lebar?: string }) {
  return (
    <div data-langkah className="flex min-h-dvh items-end px-4 pb-6 sm:px-8 lg:items-center lg:px-[max(32px,calc((100vw-1200px)/2))] lg:pb-0">
      <div className={`pointer-events-auto w-full rounded-[24px] border border-white/40 bg-white/94 p-6 shadow-[0_24px_60px_-20px_rgba(10,30,22,0.28)] backdrop-blur-xl sm:p-8 ${lebar}`}>
        {waktu && <p className="angka mb-2.5 text-[15px] tracking-wide text-hutan uppercase">{waktu}</p>}
        <h2 className="text-[clamp(26px,2.8vw,36px)]">{judul}</h2>
        {children}
      </div>
    </div>
  );
}

/**
 * Halaman pembuka dan cerita satu minggu. Maketnya menempel di layar selama halaman digulir;
 * posisi gulungan menentukan langkah cerita. Kalau WebGL tidak ada, denah datar yang dipakai.
 */
export function Cerita() {
  const wadah = useRef<HTMLElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const adegan = useRef<Adegan | null>(null);
  const lencana = useRef<(HTMLButtonElement | null)[]>([]);
  const [keadaan, setKeadaan] = useState<'muat' | 'siap' | 'datar'>('muat');
  const [tanda, setTanda] = useState(AWAL);
  const [pembuka, setPembuka] = useState(true);
  const [jalan, setJalan] = useState(false);
  const [hasil, setHasil] = useState<{ rumah: number; kantong: number } | null>(null);

  useEffect(() => {
    const k = kanvas.current!;
    const w = wadah.current!;
    let batal = false;
    let bersih = () => {};
    (async () => {
      // Judul dan tombol tampil dulu. Maketnya menyusul begitu peramban senggang.
      await new Promise<void>((ya) => ('requestIdleCallback' in window ? requestIdleCallback(() => ya(), { timeout: 1200 }) : setTimeout(ya, 200)));
      const { Adegan: Kelas, hurufRambu } = await import('../maket/adegan');
      await document.fonts.load(`800 64px ${hurufRambu()}`).catch(() => null);
      if (batal) return;
      let a: Adegan;
      try { a = new Kelas(k, matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { setKeadaan('datar'); return; }
      adegan.current = a;
      a.lencana = lencana.current;
      a.onSiang = (s) => w.style.setProperty('--siang', `${Math.round(s * 100)}%`);

      const blok = [...w.querySelectorAll<HTMLElement>('[data-langkah]')];
      let tengah: number[] = [];
      const ukur = () => { tengah = blok.map((b) => b.offsetTop + b.offsetHeight / 2); a.aturUkuran(); gulir(); };
      const gulir = () => {
        const y = scrollY - w.offsetTop + innerHeight / 2;
        let i = 0;
        while (i < tengah.length - 2 && y > tengah[i + 1]!) i++;
        const s = Math.max(0, Math.min(tengah.length - 1, i + (y - tengah[i]!) / (tengah[i + 1]! - tengah[i]!)));
        a.aturLangkah(s);
        setPembuka(s < 0.35);
      };
      const geser = (e: PointerEvent) => { if (e.pointerType === 'mouse') a.geser((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };

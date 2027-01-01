'use client';
import { Minus, Plus } from '@phosphor-icons/react';
import { useState } from 'react';
import { angka, rupiah, subtotal } from '@/lib/angka';

const BARANG = [
  { nama: 'Kardus', harga: 1500, awal: 4 },
  { nama: 'Botol plastik', harga: 2000, awal: 1.5 },
  { nama: 'Besi', harga: 4000, awal: 0 },
  { nama: 'Kertas', harga: 1200, awal: 2 },
  { nama: 'Aluminium', harga: 12000, awal: 0.5 },
];

/** Simulasi estimasi tunai di atas kanvas #f4f6fa dengan tabel hairline bersih. */
export function Hitung() {
  const [berat, setBerat] = useState(BARANG.map((b) => b.awal));
  const total = BARANG.reduce((a, b, i) => a + subtotal(berat[i]!, b.harga), 0);
  const totalKg = berat.reduce((a, b) => a + b, 0);
  const ubah = (i: number, d: number) => setBerat((x) => x.map((n, j) => (j === i ? Math.min(50, Math.max(0, n + d)) : n)));

  return (
    <section aria-labelledby="hitung" className="bg-[#f4f6fa] px-5 py-24 sm:px-8 lg:py-28">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <div>
          <h2 id="hitung" className="text-[clamp(32px,4.4vw,52px)]">
            <span className="text-abu/45">Kalkulator estimasi</span> nilai material.
          </h2>
          <output aria-live="polite" className="angka mt-7 block text-[clamp(54px,6.5vw,88px)] tracking-[-0.04em] text-hutan">
            {rupiah(total)}
          </output>
          <p className="mt-4 max-w-[40ch] text-[16px] leading-relaxed text-abu">
            Simulasi dari <b className="text-tinta">{angka(totalKg)} kg</b> material terpilah. Tarif aktual ditetapkan secara transparan oleh mitra pengumpul di wilayah operasional Anda.
          </p>
        </div>

        <ul className="divide-y divide-garis rounded-[20px] bg-white px-6 text-tinta sm:px-8">
          {BARANG.map((b, i) => (
            <li key={b.nama} className="flex items-center justify-between gap-4 py-4">
              <div>
                <b className="block text-[16px]">{b.nama}</b>

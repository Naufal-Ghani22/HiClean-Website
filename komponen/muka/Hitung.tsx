'use client';
import { Minus, Plus } from '@phosphor-icons/react';
import { useState } from 'react';
import { angka, rupiah, subtotal } from '@/lib/angka';
import { IkonBarang } from '../dasar/IkonBarang';

const BARANG = [
  { nama: 'Kardus', ikon: 'kardus', harga: 1500, awal: 4 },
  { nama: 'Botol plastik', ikon: 'botol', harga: 2000, awal: 1.5 },
  { nama: 'Besi', ikon: 'besi', harga: 4000, awal: 0 },
  { nama: 'Kertas', ikon: 'kertas', harga: 1200, awal: 2 },
  { nama: 'Aluminium', ikon: 'kaleng', harga: 12000, awal: 0.5 },
];

/** Hitungannya memakai fungsi yang sama dengan nota sungguhan. */
export function Hitung() {
  const [berat, setBerat] = useState(BARANG.map((b) => b.awal));
  const total = BARANG.reduce((a, b, i) => a + subtotal(berat[i]!, b.harga), 0);
  const ubah = (i: number, d: number) => setBerat((x) => x.map((n, j) => (j === i ? Math.min(50, Math.max(0, n + d)) : n)));
  return (
    <section aria-labelledby="hitung" className="bg-kuning px-5 py-20 text-kopi sm:px-8 lg:py-28">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-20">
        <div>
          <h2 id="hitung" className="text-[clamp(32px,4.2vw,54px)]">Kalau isi kantongmu segini</h2>
          <output aria-live="polite" className="angka mt-8 block text-[clamp(72px,11.5vw,156px)] tracking-[-0.05em]">{rupiah(total)}</output>
          <p className="mt-4 max-w-[40ch] text-[18px]">{angka(berat.reduce((a, b) => a + b, 0))} kg dengan harga contoh. Harga sebenarnya dipasang pengepul di gangmu dan terlihat sebelum barangnya keluar.</p>
        </div>
        <ul className="rounded-besar bg-white px-5 text-tinta sm:px-7">
          {BARANG.map((b, i) => (
            <li key={b.nama} className="flex items-center gap-3 border-b border-garis py-4 last:border-0 sm:gap-4">
              <IkonBarang ikon={b.ikon} className="size-11 shrink-0" />
              <span className="min-w-0 flex-1 leading-tight"><b className="block text-[17px]">{b.nama}</b><span className="text-[15px] whitespace-nowrap text-abu">{rupiah(b.harga)}/kg</span></span>
              <span className="flex items-center gap-1 rounded-sedang bg-latar p-1">
                <button type="button" onClick={() => ubah(i, -0.5)} disabled={!berat[i]} aria-label={`Kurangi ${b.nama}`} className="grid size-11 place-items-center rounded-[12px] bg-white text-hutan disabled:opacity-40"><Minus weight="bold" size={18} /></button>
                <b className="angka w-[54px] pt-1 text-center text-[21px]" aria-label={`${angka(berat[i]!)} kilogram`}>{angka(berat[i]!)}<span className="ml-0.5 text-[14px] text-abu">kg</span></b>
                <button type="button" onClick={() => ubah(i, 0.5)} aria-label={`Tambah ${b.nama}`} className="grid size-11 place-items-center rounded-[12px] bg-white text-hutan"><Plus weight="bold" size={18} /></button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

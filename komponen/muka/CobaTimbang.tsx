'use client';
import Image from 'next/image';
import { useState, type CSSProperties } from 'react';
import { kg, rupiah, subtotal } from '@/lib/angka';
import gudang from '@/public/foto/gudang.webp';
import { GulungRupiah } from '../dasar/Gulung';
import { IkonBarang } from '../dasar/IkonBarang';

const BARANG = [
  { nama: 'Kardus', ikon: 'kardus', harga: 1500, awal: 4, maks: 12 },
  { nama: 'Botol plastik', ikon: 'botol', harga: 2000, awal: 1.5, maks: 6 },
  { nama: 'Besi', ikon: 'besi', harga: 4000, awal: 2, maks: 10 },
  { nama: 'Kertas', ikon: 'kertas', harga: 1200, awal: 0, maks: 12 },
];

/** Rumus dan pembulatannya sama persis dengan yang dipakai saat pengepul menimbang. */
export function CobaTimbang() {
  const [berat, setBerat] = useState(BARANG.map((b) => b.awal));
  const isi = BARANG.map((b, i) => ({ ...b, berat: berat[i]!, uang: berat[i] ? subtotal(berat[i]!, b.harga) : 0 }));
  const total = isi.reduce((a, b) => a + b.uang, 0);
  return (
    <section id="timbang" aria-labelledby="judul-timbang" className="relative overflow-hidden bg-rimba px-5 py-20 text-white sm:px-8 lg:py-32">
      <div aria-hidden="true" className="foto-geser absolute inset-x-0 -inset-y-[12%]"><Image src={gudang} alt="" fill sizes="100vw" className="object-cover" /></div>
      <div aria-hidden="true" className="tirai-gudang absolute inset-0" />
      <div className="relative mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-20">
        <div>
          <h2 id="judul-timbang" className="max-w-[13ch] text-[clamp(36px,5vw,64px)] leading-[1]">Coba timbang barangmu</h2>
          <div className="mt-9 grid gap-3 rounded-besar bg-white p-5 text-tinta shadow-[0_40px_80px_-34px_rgb(2_18_12/0.75)] sm:p-7">
            {isi.map((b, i) => (
              <div key={b.nama} className="grid grid-cols-[48px_1fr] items-center gap-x-4">
                <IkonBarang ikon={b.ikon} className="size-12" />
                <div>
                  <p className="flex items-baseline justify-between gap-3"><b className="text-[17px]">{b.nama}</b><span className="angka text-[22px]">{kg(b.berat)}</span></p>
                  <input type="range" min={0} max={b.maks} step={0.5} value={b.berat} aria-label={`Berat ${b.nama.toLowerCase()}`} aria-valuetext={`${kg(b.berat)}, ${rupiah(b.uang)}`} onChange={(e) => setBerat((l) => l.map((x, j) => (j === i ? Number(e.target.value) : x)))} className="geser" style={{ '--isi': `${(b.berat / b.maks) * 100}%` } as CSSProperties} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="sobek mx-auto w-full max-w-[430px] bg-white px-7 py-11 text-tinta sm:px-9">
          <p className="text-[17px] text-abu">Uang yang kamu terima</p>
          <p className="angka mt-3 text-[clamp(54px,7vw,76px)] text-hutan"><GulungRupiah nilai={total} /></p>
          <ul className="mt-7 border-t-2 border-dashed border-garis">
            {isi.map((b) => <li key={b.nama} className={`flex justify-between gap-4 border-b border-garis py-3 transition-colors ${b.uang ? '' : 'text-abu'}`}><span><b>{b.nama}</b> <span className="text-abu">{kg(b.berat)}</span></span><b className="angka pt-1 text-[19px]">{rupiah(b.uang)}</b></li>)}
          </ul>
          <p className="mt-5 text-[15px] text-abu">Harga di sini contoh. Di aplikasi, tiap pengepul memasang harganya sendiri.</p>
        </div>
      </div>
    </section>
  );
}

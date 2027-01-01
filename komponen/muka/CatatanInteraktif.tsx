'use client';
import { useState } from 'react';
import { rupiah } from '@/lib/angka';
import { berikutnya, tambahHari, tanggalPendek, tanggalWib } from '@/lib/waktu';

const MINGGU = [
  { status: 'datang', label: 'Tepat waktu', petugas: 'Petugas Zona A', tiba: '07.04', rumah: '9 unit', total: 148_000 },
  { status: 'datang', label: 'Tepat waktu', petugas: 'Petugas Zona A', tiba: '07.02', rumah: '11 unit', total: 192_500 },
  { status: 'datang', label: 'Tepat waktu', petugas: 'Petugas Zona A', tiba: '07.09', rumah: '8 unit', total: 131_000 },
  { status: 'tidak', label: 'Tidak hadir', petugas: 'Petugas Zona A', tiba: '—', rumah: '0 unit', total: 0 },
  { status: 'datang', label: 'Tepat waktu', petugas: 'Petugas Zona A', tiba: '06.58', rumah: '12 unit', total: 215_000 },
  { status: 'diganti', label: 'Diganti', petugas: 'Petugas Pengganti', tiba: '07.15', rumah: '10 unit', total: 164_000 },
  { status: 'datang', label: 'Tepat waktu', petugas: 'Petugas Zona A', tiba: '07.05', rumah: '11 unit', total: 179_500 },
  { status: 'datang', label: 'Tepat waktu', petugas: 'Petugas Zona A', tiba: '07.01', rumah: '13 unit', total: 228_000 },
] as const;

const DOT = { datang: 'bg-daun', tidak: 'bg-bata', diganti: 'bg-kuning' };

/** Panel audit kehadiran mingguan dengan data netral perusahaan. */
export function CatatanInteraktif() {
  const [pilih, setPilih] = useState(5);
  const rabu = berikutnya(tanggalWib(new Date()), 3);
  const aktif = MINGGU[pilih]!;
  const tgl = tanggalPendek(tambahHari(rabu, (pilih - 8) * 7));

  return (
    <section id="catatan" aria-labelledby="judul-catatan" className="scroll-mt-20 bg-[#f4f6fa] px-5 py-24 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 id="judul-catatan" className="text-[clamp(32px,4.4vw,52px)]">
            <span className="text-abu/45">Log kehadiran &amp;</span> audit kunjungan otomatis.
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-abu">
            Setiap jadwal yang terlewat tercatat otomatis oleh sistem. Penghuni, mitra pengumpul, dan pengelola melihat rekam jejak yang identik.
          </p>
        </div>

        <div className="mt-12">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
            {MINGGU.map((m, i) => {
              const aktifItem = i === pilih;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPilih(i)}
                  aria-pressed={aktifItem}
                  className={`rounded-[16px] border px-4 py-4 text-left transition-all ${

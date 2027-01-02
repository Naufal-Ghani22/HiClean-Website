'use client';
import { PencilSimple } from '@phosphor-icons/react';
import { useState, useTransition } from 'react';
import type { Hasil } from '@/lib/aksi/hasil';
import { rupiah } from '@/lib/angka';
import type { Harga } from '@/lib/data/umum';
import { KARTU, tombol } from './dasar/gaya';
import { IkonBarang } from './dasar/IkonBarang';
import { useKabar } from './dasar/Kabar';
import { Lembar } from './dasar/Lembar';

const GESER = [-500, -100, 100, 500];

/** Harga per kg yang bisa diketuk untuk diubah. Nota lama tidak ikut berubah. */
export function DaftarHarga({ harga, simpan }: { harga: Harga[]; simpan: (jenisId: string, perKg: number) => Promise<Hasil> }) {
  const [ubah, setUbah] = useState<Harga | null>(null);
  const [nilai, setNilai] = useState('');
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const angka = Number(nilai.replace(/\D/g, ''));
  const kirim = () => mulai(async () => {
    const h = await simpan(ubah!.id, angka);
    if (h.pesan) kabari(h.pesan, h.ok);
    if (h.ok) setUbah(null);
  });
  return (
    <>
      <ul className={`${KARTU} p-2`}>
        {harga.map((h) => (
          <li key={h.id}>
            <button type="button" onClick={() => { setUbah(h); setNilai(h.per_kg ? String(h.per_kg) : ''); }} className="group flex min-h-[68px] w-full items-center gap-4 rounded-sedang px-4 text-left transition-colors hover:bg-latar">
              <IkonBarang ikon={h.ikon} className="size-10 shrink-0" />
              <b className="min-w-0 flex-1 text-[17px]">{h.nama}</b>
              {h.per_kg === null ? <b className="text-bata">Belum diisi</b> : <b className="angka pt-1 text-[21px]">{rupiah(h.per_kg)}</b>}
              <PencilSimple weight="fill" size={20} className="shrink-0 text-abu transition-colors group-hover:text-hutan" />
            </button>
          </li>
        ))}
      </ul>
      <Lembar buka={!!ubah} tutup={() => setUbah(null)} judul={ubah?.nama ?? ''}>
        <form onSubmit={(e) => { e.preventDefault(); if (nilai) kirim(); }}>
          <label className="flex items-baseline gap-2 rounded-besar border-2 border-transparent bg-latar px-5 pt-6 pb-4 transition-colors focus-within:border-hutan focus-within:bg-white">
            <span className="text-[24px] font-bold text-abu">Rp</span>
            <input autoFocus aria-label="Harga baru dalam rupiah" inputMode="numeric" value={nilai ? angka.toLocaleString('id-ID') : ''} onChange={(e) => setNilai(e.target.value.replace(/\D/g, '').slice(0, 7))} className="angka w-full min-w-0 bg-transparent text-[46px] focus:outline-none" />
            <span className="whitespace-nowrap text-abu">per kg</span>
          </label>
          <div className="mt-3 grid grid-cols-4 gap-2">{GESER.map((d) => <button key={d} type="button" onClick={() => setNilai(String(Math.max(100, angka + d)))} className={tombol('lembut', 'sedang', 'px-0!')}>{d > 0 ? '+' : '-'}{Math.abs(d)}</button>)}</div>
          <p className="mt-5 text-abu">Berlaku mulai sekarang. Nota yang sudah tersimpan tetap memakai harga lama.</p>
          <button disabled={!nilai || jalan || angka === ubah?.per_kg} className={tombol('utama', 'besar', 'mt-5 w-full')}>{jalan ? 'Menyimpan' : 'Simpan harga'}</button>
        </form>
      </Lembar>
    </>
  );
}

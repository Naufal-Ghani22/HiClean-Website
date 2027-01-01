'use client';
import { useState, useTransition } from 'react';
import type { Hasil } from '@/lib/aksi/hasil';
import { rupiah } from '@/lib/angka';
import type { Harga } from '@/lib/data/umum';
import { KARTU, tombol } from './dasar/gaya';
import { IkonBarang } from './dasar/IkonBarang';
import { useKabar } from './dasar/Kabar';
import { Lembar } from './dasar/Lembar';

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
      <ul className={`${KARTU} divide-y divide-garis px-5`}>
        {harga.map((h) => (
          <li key={h.id}>
            <button type="button" onClick={() => { setUbah(h); setNilai(h.per_kg ? String(h.per_kg) : ''); }} className="-mx-3 flex min-h-[72px] w-[calc(100%+24px)] items-center gap-3.5 rounded-sedang px-3 text-left transition-colors hover:bg-latar">
              <IkonBarang ikon={h.ikon} className="size-11" /><b className="flex-1 text-[17px]">{h.nama}</b>
              {h.per_kg === null ? <span className="font-bold text-bata">Isi harga</span> : <span className="angka pt-1 text-[22px]">{rupiah(h.per_kg)}</span>}
            </button>
          </li>
        ))}
      </ul>
      <Lembar buka={!!ubah} tutup={() => setUbah(null)} judul={`${ubah?.nama ?? ''} per kg`}>
        <form onSubmit={(e) => { e.preventDefault(); if (nilai) kirim(); }}>
          <label className="flex items-baseline gap-2 rounded-besar border-2 border-transparent bg-latar px-6 pt-6 pb-4 focus-within:border-hutan focus-within:bg-white">
            <span className="text-[24px] font-bold text-abu">Rp</span>
            <input autoFocus aria-label="Harga baru dalam rupiah" inputMode="numeric" value={nilai ? angka.toLocaleString('id-ID') : ''} onChange={(e) => setNilai(e.target.value.replace(/\D/g, '').slice(0, 7))} className="angka w-full bg-transparent text-[52px] focus:outline-none" />
          </label>
          <p className="mt-4 text-abu">Berlaku mulai sekarang. Nota yang sudah dibuat tetap memakai harga lama.</p>
          <button disabled={!nilai || jalan || angka === ubah?.per_kg} className={tombol('utama', 'besar', 'mt-6 w-full')}>{jalan ? 'Menyimpan' : 'Simpan harga'}</button>
        </form>
      </Lembar>
    </>
  );
}

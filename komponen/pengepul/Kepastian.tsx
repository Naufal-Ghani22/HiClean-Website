'use client';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { useState, useTransition } from 'react';
import type { Hasil } from '@/lib/aksi/hasil';
import { berhalangan, pastikanDatang } from '@/lib/aksi/pengepul';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';
import { PilihAlasan } from '../dasar/PilihAlasan';

const ALASAN = ['Sakit', 'Motor rusak', 'Urusan keluarga', 'Hujan deras'];

/** Petugas memastikan datang sehari sebelumnya, jadi pengelola sempat menunjuk pengganti kalau tidak bisa. */
/** Pada hari jemputnya tombol utama adalah "Tiba", jadi di sini tersisa pilihan berhalangan saja. */
export function Kepastian({ gang, hariIni = false }: { hariIni?: boolean; gang: { id: string; nama: string; pasti: boolean; halangan: string | null }[] }) {
  const [buka, setBuka] = useState(false);
  const [pilih, setPilih] = useState<string[]>([]);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const kirim = (aksi: () => Promise<Hasil>) => mulai(async () => { const h = await aksi(); if (h.pesan) kabari(h.pesan, h.ok); if (h.ok) setBuka(false); });
  const semua = gang.map((g) => g.id);
  const halangan = gang.filter((g) => g.halangan !== null);
  const pasti = gang.every((g) => g.pasti);
  const buku = () => { setPilih(halangan.length ? halangan.map((h) => h.id) : semua); setBuka(true); };

  return (
    <>
      {halangan.length ? (
        <div>
          <p className="flex gap-2.5 text-[17px] font-bold"><WarningCircle weight="fill" size={26} className="shrink-0 text-kuning" />Berhalangan di {halangan.length === gang.length ? 'semua gang' : halangan.map((h) => h.nama).join(', ')}</p>
          <p className="mt-1.5 text-white/85">{halangan[0]!.halangan}. Pengelola sedang menunjuk pengganti.</p>
          <button type="button" disabled={jalan} onClick={() => kirim(() => pastikanDatang(halangan.map((h) => h.id)))} className={tombol('terang', 'besar', 'mt-5 w-full')}>Ternyata bisa datang</button>
        </div>
      ) : hariIni ? (
        <button type="button" onClick={buku} className={tombol('terang', 'besar', 'w-full')}>Berhalangan</button>
      ) : pasti ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="flex items-center gap-2.5 text-[17px] font-bold"><CheckCircle weight="fill" size={26} className="text-pucuk" />Kamu sudah memastikan datang</p>
          <button type="button" onClick={buku} className={tombol('terang', 'sedang')}>Berhalangan</button>
        </div>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-[1.4fr_1fr]">
          <button type="button" disabled={jalan} onClick={() => kirim(() => pastikanDatang(semua))} className={tombol('aksi')}>{jalan ? 'Mencatat' : 'Ya, aku datang'}</button>
          <button type="button" onClick={buku} className={tombol('terang')}>Berhalangan</button>
        </div>
      )}
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Kenapa berhalangan?">
        <div className="text-tinta">
          {gang.length > 1 && (
            <fieldset className="mb-6"><legend className="mb-2 font-bold">Gang yang tidak bisa didatangi</legend>
              <div className="flex flex-wrap gap-2">
                {gang.map((g) => { const ya = pilih.includes(g.id); return <label key={g.id} className={`flex min-h-12 cursor-pointer items-center rounded-full px-5 font-bold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-daun ${ya ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'}`}><input type="checkbox" checked={ya} onChange={() => setPilih((p) => (ya ? p.filter((x) => x !== g.id) : [...p, g.id]))} className="sr-only" />{g.nama}</label>; })}
              </div>
            </fieldset>
          )}
          <PilihAlasan pilihan={ALASAN} label="Atau tulis sendiri" teks="Beri tahu pengelola" jalan={jalan || !pilih.length} kirim={(a) => kirim(() => berhalangan(pilih, a))} />
        </div>
      </Lembar>
    </>
  );
}

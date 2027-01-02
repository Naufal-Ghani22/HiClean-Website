'use client';
import { useState, useTransition } from 'react';
import type { Hasil } from '@/lib/aksi/hasil';
import { batalLewati, lewatiRumah } from '@/lib/aksi/pengepul';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';
import { PilihAlasan } from '../dasar/PilihAlasan';

const ALASAN = ['Tidak ada orang', 'Barang belum siap', 'Barang tidak bisa dibeli', 'Minta minggu depan'];

export function Lewati({ kunjungan, warga, nama }: { kunjungan: string; warga: string; nama: string }) {
  const [buka, setBuka] = useState(false);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={tombol('terang')}>Lewati</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul={`Kenapa ${nama} dilewati?`}>
        <div className="text-tinta">
          <p className="-mt-2 mb-5 text-abu">{nama} dan pengelola bisa membaca alasannya.</p>
          <PilihAlasan pilihan={ALASAN} label="Atau tulis sendiri" teks="Lewati rumah ini" jalan={jalan} kirim={(a) => mulai(async () => { const h = await lewatiRumah(kunjungan, warga, a); if (h.pesan) kabari(h.pesan, h.ok); if (h.ok) setBuka(false); })} />
        </div>
      </Lembar>
    </>
  );
}

export function KembalikanRumah({ kunjungan, warga }: { kunjungan: string; warga: string }) {
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  return <button type="button" disabled={jalan} onClick={() => mulai(async () => { const h: Hasil = await batalLewati(kunjungan, warga); if (h.pesan) kabari(h.pesan, h.ok); })} className={tombol('lembut', 'sedang')}>Kembalikan</button>;
}

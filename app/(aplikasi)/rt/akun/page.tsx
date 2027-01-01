import type { Metadata } from 'next';
import { PengaturanAkun } from '@/komponen/Akun';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Akun' };

export default async function Akun() {
  const p = await wajib('pengelola');
  return (
    <>
      <KepalaHalaman judul={p.nama} keterangan={`Pengelola ${p.nama_wilayah}`} />
      <PengaturanAkun nama={p.nama} contoh={p.contoh} />
    </>
  );
}

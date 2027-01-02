import type { Metadata } from 'next';
import { PengaturanAkun } from '@/komponen/Akun';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Akun' };

export default async function Akun() {
  const p = await wajib('warga');
  return (
    <>
      <KepalaHalaman judul={p.nama} keterangan={`${p.nama_gang} No. ${p.no_rumah} | ${p.nama_wilayah}`} />
      <PengaturanAkun nama={p.nama} contoh={p.contoh} patokan={p.patokan} />
    </>
  );
}

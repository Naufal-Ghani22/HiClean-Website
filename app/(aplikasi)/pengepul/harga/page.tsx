import type { Metadata } from 'next';
import { DaftarHarga } from '@/komponen/DaftarHarga';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { simpanHargaSaya } from '@/lib/aksi/pengepul';
import { hargaSaya } from '@/lib/data/pengepul';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Harga' };

export default async function HargaPengepul() {
  const p = await wajib('pengepul');
  return (
    <div className="max-w-[620px]">
      <KepalaHalaman judul="Harga belimu" keterangan="Warga di gang tetapmu melihat daftar ini sebelum mengeluarkan barang." />
      <DaftarHarga harga={await hargaSaya(p)} simpan={simpanHargaSaya} />
    </div>
  );
}

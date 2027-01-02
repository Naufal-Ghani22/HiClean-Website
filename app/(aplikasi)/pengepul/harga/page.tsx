import type { Metadata } from 'next';
import { DaftarHarga } from '@/komponen/DaftarHarga';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { simpanHargaSaya } from '@/lib/aksi/pengepul';
import { hargaSaya } from '@/lib/data/pengepul';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Harga' };

export default async function HargaPengepul() {
  const p = await wajib('pengepul');
  const daftar = await hargaSaya(p);
  const terisi = daftar.filter((d) => d.per_kg !== null).length;

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Daftar Harga Beli Resmi"
        keterangan="Tarif acuan pembelian material daur ulang yang ditampilkan secara transparan kepada seluruh warga di wilayah tugas Anda."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#bbf7d0] bg-[#eef8f2]/80 px-5 py-4">
        <div>
          <p className="text-[13px] font-bold text-[#0f5c42]">
            {terisi} dari {daftar.length} material sudah memiliki tarif aktif
          </p>
          <p className="mt-0.5 text-[12px] text-abu">
            Ketuk kartu material untuk memperbarui harga beli per kilogram.
          </p>
        </div>
        <span className="rounded-full border border-[#bbf7d0] bg-white px-3 py-1 text-[11px] font-bold text-[#168f4d]">
          Sinkron ke Halaman Warga
        </span>
      </div>

      <DaftarHarga harga={daftar} simpan={simpanHargaSaya} />
    </div>
  );
}

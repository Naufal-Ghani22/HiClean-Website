import { Tag } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { DaftarHarga } from '@/komponen/DaftarHarga';
import { Bagian, KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { TambahJenis } from '@/komponen/rt/Formulir';
import { simpanHarga } from '@/lib/aksi/rt';
import { hargaWilayah } from '@/lib/data/rt';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Harga' };

export default async function HargaRt() {
  const p = await wajib('pengelola');
  const semua = await hargaWilayah(p);
  const tetap = semua.filter((d) => d.petugas.gang > 0 || d.harga.some((h) => h.per_kg !== null));
  const daftar = tetap.length ? tetap : semua;
  return (
    <div>
      <KepalaHalaman judul="Harga per kg" keterangan="Tiap gang memakai harga pengepul tetapnya, juga saat petugasnya sedang diganti."><TambahJenis /></KepalaHalaman>
      {daftar.length ? (
        <div className="grid grid-cols-1 gap-9 md:grid-cols-2">
          {daftar.map(({ petugas, harga }) => <Bagian key={petugas.id} judul={petugas.nama}><DaftarHarga harga={harga} simpan={simpanHarga.bind(null, petugas.id)} /></Bagian>)}
        </div>
      ) : <Kosong ikon={<Tag weight="fill" size={32} />} judul="Belum ada pengepul">Daftarkan pengepul di halaman Petugas. Setelah itu harganya bisa diisi di sini atau oleh pengepul sendiri.</Kosong>}
    </div>
  );
}

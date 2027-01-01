import { Tag } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { DaftarHarga } from '@/komponen/DaftarHarga';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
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
  const cadangan = semua.filter((d) => !daftar.includes(d)).map((d) => d.petugas.nama);
  return (
    <div>
      <KepalaHalaman judul="Harga per kg" keterangan="Warga melihat harga dari pengepul tetap gangnya. Kalau petugasnya diganti, harganya tidak berubah."><TambahJenis /></KepalaHalaman>
      {daftar.length ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 2xl:grid-cols-3">
          {daftar.map(({ petugas, harga }) => <section key={petugas.id}><h2 className="mb-1 text-[23px]">{petugas.nama}</h2><p className="mb-3 text-abu">{petugas.gang ? `Pengepul tetap ${petugas.gang} gang` : 'Cadangan, belum punya gang tetap'}</p><DaftarHarga harga={harga} simpan={simpanHarga.bind(null, petugas.id)} /></section>)}
          {cadangan.length > 0 && <p className="self-start rounded-besar bg-embun p-6 md:mt-[74px]"><b>{cadangan.join(', ')}</b> bertugas sebagai cadangan. Kalau menggantikan, yang dipakai adalah harga pengepul tetap gang itu.</p>}
        </div>
      ) : <Kosong ikon={<Tag weight="fill" size={32} />} judul="Belum ada pengepul">Daftarkan pengepul di halaman Warga. Setelah itu harganya bisa diisi di sini atau oleh pengepul sendiri.</Kosong>}
    </div>
  );
}

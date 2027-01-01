import type { Metadata } from 'next';
import { PilihPeran } from '@/komponen/PilihPeran';
import { mulaiContoh } from '@/lib/aksi/contoh';

export const metadata: Metadata = { title: 'Coba tanpa daftar' };

export default async function Halaman({ searchParams }: { searchParams: Promise<{ ruang?: string }> }) {
  const { ruang } = await searchParams;
  return (
    <PilihPeran aksi={mulaiContoh} judul="Mau mencoba sebagai siapa?"
      keterangan="Kamu mendapat satu RT contoh milikmu sendiri, lengkap dengan riwayat delapan minggu. Perannya bisa diganti kapan saja."
      kabar={ruang === 'habis' ? 'Ruang contoh itu sudah dihapus. Buat yang baru di bawah.' : undefined} />
  );
}

import type { Metadata } from 'next';
import { HalamanTeks } from '@/komponen/muka/HalamanTeks';

export const metadata: Metadata = { title: 'Ketentuan', description: 'Aturan memakai ECOVA untuk warga, pengepul, dan pengelola RT.' };

const BAGIAN: [string, string][] = [
  ['Jadwal', 'Pengelola RT memasang hari dan jam jemput. Pengepul mendatangi gang pada hari itu, termasuk saat belum ada warga yang menandai.'],
  ['Harga dan pembayaran', 'Harga per kg dipasang oleh pengepul tetap gang dan terlihat sebelum barang ditimbang. Uangnya dibayar tunai di depan rumah. ECOVA tidak menyimpan atau memindahkan uang.'],
  ['Nota', 'Nota bisa dibetulkan selama pengepul masih berada di gang. Setelah gang ditutup, nota terkunci.'],
  ['Kalau tidak cocok', 'Warga bisa melaporkan nota. Pengelola RT memeriksanya dengan kedua pihak dan menulis hasilnya di nota yang sama.'],
  ['Kas gang', 'Warga boleh menyisihkan hasil notanya untuk kas. Uangnya dipegang pengelola RT, dan pemasukan serta pemakaiannya terbaca warga gang.'],
  ['Status layanan', 'ECOVA adalah purwarupa untuk ITC 9.0. Jangan memakai data pribadi yang sensitif di dalamnya.'],
];

export default function Ketentuan() {
  return <HalamanTeks judul="Ketentuan" pembaruan="2 Januari 2027" bagian={BAGIAN} />;
}

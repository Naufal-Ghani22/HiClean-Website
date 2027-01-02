import type { Metadata } from 'next';
import { HalamanTeks } from '@/komponen/muka/HalamanTeks';

export const metadata: Metadata = { title: 'Privasi', description: 'Data apa saja yang disimpan ECOVA dan siapa yang bisa melihatnya.' };

const BAGIAN: [string, string][] = [
  ['Yang kami simpan', 'Nama panggilan, nomor rumah, gang, tanda barang, dan isi nota: jenis, berat, harga, dan jumlah uangnya. Patokan rumah hanya disimpan kalau kamu menulisnya.'],
  ['Siapa yang bisa melihat', 'Notamu terbaca olehmu, pengepul yang menimbang, dan pengelola RT. Tetangga tidak bisa melihat barang atau uangmu.'],
  ['Lokasi', 'Lokasi petugas dipakai sekali saat menekan tiba untuk menghitung jarak ke titik gang. Yang disimpan jaraknya saja. Lokasi warga tidak pernah diminta.'],
  ['Suara dan foto', 'Suaramu diubah menjadi tulisan oleh peramban dan tidak kami simpan. Foto barang dipakai sekali untuk menebak jenisnya, lalu dibuang.'],
  ['Kata sandi', 'Sandi disimpan dalam bentuk acak yang tidak bisa dibaca balik. Setelah beberapa kali salah, percobaan masuk ditahan 15 menit.'],
  ['Menghapus akun', 'Minta pengelola RT mengeluarkanmu dari gang. Kamu tidak bisa masuk lagi, dan nota lamamu tetap disimpan sebagai catatan gang.'],
];

export default function Privasi() {
  return <HalamanTeks judul="Privasi" pembaruan="2 Januari 2027" bagian={BAGIAN} />;
}

import type { Metadata } from 'next';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description: 'Kebijakan privasi dan perlindungan data pengguna PT Ecova Lingkungan Nusantara.',
};

const PASAL = [
  {
    judul: '1. Data yang Kami Kumpulkan',
    isi: 'Kami mengumpulkan data minimal yang diperlukan untuk mengoperasikan jadwal penjemputan: nama akun, nomor rumah dan gang, catatan penandaan barang, serta rincian nota penimbangan (jenis material, berat, dan nilai rupiah).',
  },
  {
    judul: '2. Pembatasan Akses Per Akun',
    isi: 'Setiap akun memiliki batasan akses yang ketat. Warga hanya dapat melihat nota dan riwayat rumahnya sendiri; tetangga hanya melihat jumlah rumah yang ikut menandai pada hari jemput.',
  },
  {
    judul: '3. Keamanan Kata Sandi & Sesi Masuk',
    isi: 'Kata sandi dan sesi masuk dilindungi dengan enkripsi acak serta pembatasan percobaan masuk yang gagal untuk mencegah penyalahgunaan akun.',
  },
  {
    judul: '4. Hak Pengguna & Kontak Privasi',
    isi: 'Anda dapat memperbarui informasi akun atau meminta penghapusan data pribadi dengan menghubungi tim privasi kami di halo@ecova.id.',
  },
];

export default function HalamanPrivasi() {

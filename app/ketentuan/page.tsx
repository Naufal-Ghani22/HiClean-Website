import type { Metadata } from 'next';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan',
  description: 'Syarat dan ketentuan penggunaan platform ECOVA.',
};

const PASAL = [
  {
    judul: '1. Ruang Lingkup Layanan',
    isi: 'ECOVA menyediakan platform koordinasi jadwal penjemputan barang bekas per gang, pencatatan timbangan, dan pelaporan riwayat untuk warga, pengepul mitra, serta pengelola RT/kawasan.',
  },
  {
    judul: '2. Ketentuan Harga & Pembayaran Tunai',
    isi: 'Harga per kilogram ditentukan secara terbuka oleh pengepul yang bertugas di gang terkait. Pembayaran kepada warga dilakukan secara tunai langsung pada saat penimbangan di depan rumah, disertai nota digital pada sistem.',
  },
  {
    judul: '3. Integritas Catatan & Penyelesaian Selisih',
    isi: 'Nota yang telah ditutup tidak dapat diubah secara sepihak. Apabila terdapat ketidaksesuaian berat atau nilai, warga dapat mengajukan laporan melalui menu nota untuk ditinjau oleh pengelola RT bersama pengepul.',
  },
  {
    judul: '4. Perubahan Layanan & Kontak',
    isi: 'PT Ecova Lingkungan Nusantara berhak memperbarui ketentuan ini sesuai perkembangan layanan. Pertanyaan terkait kerja sama atau ketentuan dapat dikirim ke halo@ecova.id.',
  },
];

export default function HalamanKetentuan() {

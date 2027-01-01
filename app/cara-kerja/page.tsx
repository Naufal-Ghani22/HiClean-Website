import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';
import kantorEcova from '@/public/gambar/kantor-ecova.jpg';

export const metadata: Metadata = {
  title: 'Cara Kerja',
  description: 'Penjabaran lengkap alur kerja ECOVA dari persiapan jadwal, penjemputan, penimbangan, hingga pelaporan.',
};

const ALUR_PERAN = [
  {
    peran: 'Penghuni & Rumah Tangga',
    ringkas: 'Cukup pilah di rumah dan keluarkan di hari yang sama setiap minggu.',
    langkah: [
      'Lihat hari jemput tetap wilayah Anda dan daftar harga material yang berlaku.',
      'Tandai jenis barang yang siap diambil, atau pilih kosong jika minggu itu belum ada.',
      'Terima bayaran tunai langsung di depan rumah beserta nota digital yang tersimpan rapi.',
    ],
  },
  {
    peran: 'Mitra Pengumpul Lapangan',
    ringkas: 'Berangkat dengan rute pasti tanpa membuang waktu dan bensin di gang kosong.',
    langkah: [
      'Cek daftar rumah yang sudah menandai barang sebelum memulai rute penjemputan.',
      'Tekan tombol tiba saat memasuki wilayah agar jam kedatangan tercatat resmi oleh sistem.',
      'Input berat timbangan di tempat; total rupiah terhitung otomatis dan warga tanpa HP tetap tercatat.',
    ],
  },
  {
    peran: 'Pengelola Wilayah & Kawasan',
    ringkas: 'Kontrol penuh atas jadwal, petugas pengganti, dan laporan bulanan.',
    langkah: [
      'Atur hari jemput tetap tiap wilayah dan cetak poster berkode QR untuk dipasang di titik akses.',
      'Tunjuk petugas pengganti dalam sekali klik apabila petugas utama berhalangan hadir.',
      'Tinjau laporan selisih dari warga dan unduh seluruh rekap berat material dalam bentuk tabel Excel.',
    ],
  },
];

const FASE = [
  {
    no: '01',
    waktu: 'Sebelum hari jemput',
    judul: 'Sinyal kesiapan dari tiap rumah',
    isi: 'Selama ini pengumpul keliling tanpa tahu rumah mana yang punya barang. Di ECOVA, warga cukup menandai dari rumah sehingga rute pengumpul langsung terarah dan efisien.',
  },
  {
    no: '02',
    waktu: 'Saat petugas tiba',
    judul: 'Jam kedatangan tercatat otomatis',
    isi: 'Ketika petugas tiba di wilayah dan menekan tombol mulai, sistem mencatat waktunya secara langsung. Warga dan pengelola bisa memantau apakah jadwal minggu itu berjalan tepat waktu.',
  },
  {
    no: '03',
    waktu: 'Proses penimbangan',
    judul: 'Harga terbuka dan bayar tunai di tempat',
    isi: 'Warga sudah melihat harga per kilogram sebelum barang keluar. Petugas menimbang, mengetik beratnya, membayar tunai di depan rumah, dan nota langsung masuk ke akun warga.',
  },
  {
    no: '04',
    waktu: 'Setelah kunjungan selesai',

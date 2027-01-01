import { CaretDown } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { AkordeonSistem } from '@/komponen/muka/AkordeonSistem';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { Cerita } from '@/komponen/muka/Cerita';
import { DampakBranding } from '@/komponen/muka/DampakBranding';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';
import { KeunggulanEcova } from '@/komponen/muka/KeunggulanEcova';
import { LayarPeran } from '@/komponen/muka/LayarPeran';
import { PaketHarga } from '@/komponen/muka/PaketHarga';

/** Tanggal di deret contoh mengikuti minggu berjalan. */
export const revalidate = 86_400;

const TANYA = [
  ['Siapa mitra pengumpul yang bertugas di lapangan?', 'Mitra pengumpul atau bank sampah terverifikasi yang didaftarkan oleh pengurus lingkungan atau pengelola kawasan, sehingga identitas petugas tercatat jelas sebelum penjemputan.'],
  ['Di wilayah mana saja ECOVA dapat digunakan?', 'Di seluruh Indonesia. Pengurus RT/RW, pengelola perumahan, apartemen, maupun pemerintah daerah dapat mengaktifkan jadwal operasional sesuai zona masing-masing.'],
  ['Bagaimana jika pada minggu tertentu tidak ada material?', 'Pengguna dapat menandai status kosong di akun atau tidak mengeluarkan barang. Petugas tetap menjalankan rute terjadwal tanpa penalti bagi warga.'],
  ['Bagaimana penanganan jika petugas berhalangan?', 'Petugas melaporkan kendala melalui sistem, lalu pengelola wilayah menunjuk petugas pengganti untuk sesi tersebut dengan tarif material yang tetap berlaku.'],
  ['Apakah penghuni tanpa ponsel pintar tetap bisa berpartisipasi?', 'Bisa. Petugas mencatat nomor unit rumah saat penimbangan berlangsung, dan riwayat transaksi tersebut otomatis terhubung jika akun didaftarkan kemudian.'],
  ['Bagaimana mekanisme jika terjadi selisih timbangan?', 'Setiap nota memiliki tombol laporan ketidaksesuaian. Pengelola wilayah dapat mencocokkan catatan dengan petugas dan menyimpan penyelesaiannya langsung di riwayat nota.'],
];

function Tanya() {
  return (
    <section id="tanya" aria-labelledby="judul-tanya" className="relative scroll-mt-20 overflow-hidden bg-[#f4f6fa] px-5 py-24 sm:px-8 lg:py-28">

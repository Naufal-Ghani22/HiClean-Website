import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';
import gedungEcova from '@/public/gambar/gedung-ecova.png';
import pusatOperasional3d from '@/public/gambar/pusat-operasional-3d.png';

export const metadata: Metadata = {
  title: 'Tentang Kami',
  description: 'Visi, misi, prinsip operasional, dan arsitektur keamanan PT Ecova Lingkungan Nusantara.',
};

const PRINSIP = [
  {
    no: '01',
    judul: 'Kepastian Jadwal',
    isi: 'Hambatan terbesar daur ulang rumah tangga bukan kurangnya material, melainkan ketidakpastian waktu jemput. ECOVA mengunci satu hari tetap per wilayah agar kebiasaan memilah terbentuk alami.',
  },
  {
    no: '02',
    judul: 'Inklusif untuk Semua Kalangan',
    isi: 'Teknologi tidak boleh menyingkirkan warga yang tidak memakai ponsel pintar. Petugas tetap mencatat nomor unit rumah saat penimbangan dan seluruh notanya tersimpan rapi.',
  },
  {
    no: '03',
    judul: 'Transparansi Tiga Arah',
    isi: 'Warga, mitra pengumpul, dan pengelola wilayah membaca catatan kedatangan serta timbangan yang sama sehingga akuntabilitas berjalan tanpa perdebatan.',
  },
];

const KEAMANAN = [
  'Setiap akun penghuni hanya dapat membuka nota rumahnya sendiri sehingga privasi transaksi tiap keluarga tetap terjaga.',
  'Jam tiba petugas dicatat langsung oleh sistem pada saat mulai keliling dan tidak dapat dimundurkan oleh siapa pun.',
  'Total rupiah pada nota dicocokkan otomatis dengan rincian berat barang dan terkunci setelah kunjungan wilayah selesai.',
  'Kata sandi dan sesi masuk dilindungi enkripsi acak serta pembatasan percobaan masuk untuk mencegah penyalahgunaan akun.',
];

export default function HalamanTentang() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white">
        <section className="relative overflow-hidden px-5 py-20 sm:px-8 lg:py-24">
          <img src="/gambar/tentang-arsitektur.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.07] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
          <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div>
              <h1 className="max-w-[16ch] text-[clamp(38px,5vw,62px)] leading-[1.02]">
                Infrastruktur daur ulang <span className="text-abu/45">yang bisa diandalkan.</span>
              </h1>
              <p className="mt-6 max-w-[50ch] text-[18px] leading-relaxed text-abu">
                PT Ecova Lingkungan Nusantara lahir dari pengamatan di permukiman Indonesia: mayoritas sampah rumah tangga sebenarnya bernilai ekonomi, namun rantai jemputnya berjalan tanpa jadwal dan tanpa catatan.
              </p>
              <p className="mt-4 max-w-[50ch] text-[16px] leading-relaxed text-abu">
                Misi kami adalah menghadirkan kepastian operasional bagi warga, efisiensi rute bagi mitra pengumpul, serta data terstruktur bagi pengelola kawasan dan pemerintah daerah.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/daftar"
                  className="inline-flex min-h-[48px] items-center rounded-full bg-hutan px-6 text-[14px] font-bold text-white transition-colors hover:bg-rimba"
                >
                  Daftar Akun
                </Link>

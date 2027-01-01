import { ArrowUpRight, Check, Minus } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';

export const metadata: Metadata = {
  title: 'Paket & Harga',
  description: 'Skema langganan ECOVA untuk pengelola wilayah, kawasan properti, dan pemerintah daerah.',
};

const TIER = [
  {
    segmen: 'Komunitas & Wilayah',
    judul: 'Operasional Wilayah',
    harga: 'Rp149.000',
    satuan: 'per wilayah / bulan · Uji coba 14 hari',
    keterangan: 'Untuk pengelola wilayah hunian dan mitra pengumpul yang membutuhkan jadwal teratur serta pembukuan transparan.',
    fitur: [
      'Akses gratis tanpa batas untuk seluruh penghuni',
      'Jadwal jemput mingguan & penunjukan pengganti instan',
      'Peta rute rumah siap jemput & pencatatan non-HP',
      'Poster QR pendaftaran wilayah siap cetak & unduh tabel Excel',
      'Nota digital terkunci & mekanisme verifikasi selisih',
    ],
    cta: 'Mulai Uji Coba 14 Hari',
    href: '/daftar/rt',
    utama: false,
  },
  {
    segmen: 'Properti & Kawasan',
    judul: 'Pengelola Kawasan',
    harga: 'Rp690.000',
    satuan: 'per kawasan / bulan · Hingga 10 klaster',
    keterangan: 'Untuk developer perumahan, apartemen, dan pengelola kawasan komersial yang membutuhkan kontrol SLA petugas.',
    fitur: [
      'Semua kapabilitas paket Wilayah & Mitra',
      'Dashboard pemantauan terpusat lintas klaster',
      'Pelacakan kepatuhan jam tiba petugas (timestamp server)',
      'Rekap tonase material bulanan untuk pelaporan ESG',
      'Dukungan onboarding & pelatihan tim pengelola kawasan',
    ],
    cta: 'Pilih Paket Kawasan',
    href: '/mitra?segmen=kawasan',
    utama: true,
  },
  {
    segmen: 'Sektor Publik & Offtaker',
    judul: 'Pemda & Industri',
    harga: 'Kustom',
    satuan: 'Kontrak tahunan · Skala kota / industri',
    keterangan: 'Dirancang untuk Dinas Lingkungan Hidup (DLH), kelurahan/kecamatan, dan pabrik daur ulang mitra pasokan.',
    fitur: [
      'Agregasi data pengurangan sampah lintas wilayah',
      'Proyeksi pasokan material terpilah mingguan',
      'Integrasi operasional dengan bank sampah induk',
      'Pendampingan implementasi penuh di zona percontohan',
      'Laporan khusus instansi & dukungan teknis prioritas',
    ],
    cta: 'Hubungi Tim ECOVA',
    href: '/mitra?segmen=pemda',
    utama: false,
  },
] as const;

const PERBANDINGAN = [
  { fitur: 'Akun warga untuk melihat jadwal & nota pribadi', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Jadwal jemput mingguan & penunjukan pengganti', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Pencatatan unit rumah tanpa smartphone', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Poster QR pendaftaran wilayah siap cetak', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Ekspor riwayat kunjungan & transaksi ke tabel Excel', wilayah: true, kawasan: true, pemda: true },
  { fitur: 'Panel pemantauan multi-klaster (hingga 10 zona)', wilayah: false, kawasan: true, pemda: true },
  { fitur: 'Pemantauan ketepatan waktu kedatangan petugas', wilayah: false, kawasan: true, pemda: true },
  { fitur: 'Rekap berat material untuk laporan lingkungan berkala', wilayah: false, kawasan: true, pemda: true },
  { fitur: 'Integrasi data lintas kelurahan / DLH', wilayah: false, kawasan: false, pemda: true },
  { fitur: 'Pendampingan implementasi lapangan penuh', wilayah: false, kawasan: false, pemda: true },
];

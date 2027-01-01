import { Check } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

const PAKET = [
  {
    nama: 'Warga & Rumah',
    harga: 'Rp0',
    satuan: 'Gratis untuk penghuni',
    isi: 'Akses dasar bagi warga untuk memantau jadwal dan menerima nota digital.',
    fitur: ['Lihat jadwal jemput mingguan', 'Tandai barang dari rumah', 'Simpan nota tunai pribadi'],
    cta: 'Daftar Warga',
    href: '/daftar',
    unggul: false,
  },
  {
    nama: 'Komunitas & Wilayah',
    harga: 'Rp149rb',
    satuan: 'per wilayah / bulan · Uji coba 14 hari',
    isi: 'Untuk pengelola wilayah hunian dan mitra pengumpul aktif.',
    fitur: ['Peta rute & penunjukan pengganti', 'Poster QR wilayah siap cetak', 'Pencatatan non-HP & unduh tabel'],
    cta: 'Mulai Uji Coba',
    href: '/daftar/rt',
    unggul: false,
  },
  {
    nama: 'Kawasan & Properti',
    harga: 'Rp690rb',
    satuan: 'per kawasan / bulan · Hingga 10 klaster',
    isi: 'Untuk developer perumahan, apartemen, atau pengelola kawasan komersial.',
    fitur: ['Dashboard pantau lintas klaster', 'Pemantauan ketepatan jadwal', 'Rekap berat bulanan siap lapor'],
    cta: 'Pilih Paket Kawasan',
    href: '/mitra?segmen=kawasan',
    unggul: true,
  },
  {
    nama: 'Pemda & Industri',

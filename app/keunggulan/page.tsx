import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';
import pusatKendali from '@/public/gambar/pusat-kendali.jpg';

export const metadata: Metadata = {
  title: 'Keunggulan',
  description: 'Alasan mengapa ECOVA lebih tepercaya, adil, dan mudah diaudit dibanding penjemputan barang bekas konvensional.',
};

const PILAR = [
  {
    no: '01',
    judul: 'Minggu yang terlewat tidak hilang begitu saja',
    isi: 'Kalau sampai hari jemput berakhir petugas belum datang, sistem mencatatnya sebagai tidak hadir. Semua warga dan pengelola bisa melihat pola kedatangannya dengan jujur.',
  },
  {
    no: '02',
    judul: 'Jam kedatangan tidak bisa dimundurkan',
    isi: 'Waktu tiba dicatat langsung oleh sistem saat petugas mulai keliling. Tidak ada lagi laporan palsu soal jam datang yang sering memicu keluhan warga.',
  },
  {
    no: '03',
    judul: 'Privasi nota tiap rumah terjaga ketat',
    isi: 'Warga hanya bisa melihat nota miliknya sendiri. Tetangga hanya melihat jumlah rumah yang ikut menandai, bukan berapa berat barang atau uang yang diterima rumah lain.',
  },
  {
    no: '04',
    judul: 'Nota terkunci otomatis dan ada jalur komplain',
    isi: 'Setelah kunjungan selesai, angka di nota tidak bisa diubah sepihak. Jika berat terasa kurang pas, warga bisa melapor langsung dari nota untuk dicocokkan oleh pengelola.',
  },
];

const JAMINAN = [
  { label: 'Tanpa tebak harga', nilai: 'Daftar harga per kilogram selalu terbuka di akun warga sebelum barang dikeluarkan.' },
  { label: 'Pengganti cepat', nilai: 'Jika petugas berhalangan, pengelola bisa menunjuk pengganti agar jadwal tetap jalan.' },
  { label: 'Siap laporan wilayah', nilai: 'Seluruh riwayat penjemputan dan berat material bisa diunduh dalam bentuk tabel Excel kapan saja.' },
];

export default function HalamanKeunggulan() {
  return (
    <>
      <BilahAtas />
      <main className="bg-white">
        {/* Hero gelap penuh warna hijau hutan (berbeda dari halaman lain) */}

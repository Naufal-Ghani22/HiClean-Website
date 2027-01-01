import { Buildings, ChartBar, CheckCircle, Handshake } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { FormMitra } from '@/komponen/muka/FormMitra';
import { KakiPerusahaan } from '@/komponen/muka/KakiPerusahaan';

export const metadata: Metadata = {
  title: 'Kemitraan B2B & B2G',
  description: 'Bermitra dengan ECOVA untuk pengelolaan sampah terstruktur di kawasan perumahan, apartemen, dan pemerintah daerah.',
};

const MANFAAT = [
  {
    ikon: Buildings,
    judul: 'Kawasan & Developer Properti',
    isi: 'Satu panel untuk memantau kedatangan petugas di seluruh klaster, memastikan kebersihan lingkungan, dan menyusun laporan tahunan.',
  },
  {
    ikon: ChartBar,
    judul: 'Pemerintah Daerah & DLH',
    isi: 'Data timbulan dan pengurangan sampah rumah tangga terpilah secara riil per kelurahan untuk mendukung target pengurangan sampah kota.',
  },
  {
    ikon: Handshake,
    judul: 'Offtaker & Industri Daur Ulang',
    isi: 'Pasokan material kardus, plastik, dan logam yang terjadwal mingguan dengan proyeksi volume dari tanda warga sebelum hari jemput.',
  },
];

export default async function HalamanMitra({
  searchParams,
}: {
  searchParams: Promise<{ segmen?: string }>;
}) {
  const { segmen } = await searchParams;
  const awalSegmen = segmen === 'pemda' || segmen === 'offtaker' ? segmen : 'kawasan';

  return (
    <>
      <BilahAtas />
      <main className="bg-latar px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-start lg:gap-16">
          <div>
            <p className="text-[13px] font-bold tracking-wider text-hutan uppercase">Kemitraan Strategis</p>
            <h1 className="mt-3 text-[clamp(34px,4.5vw,56px)] leading-[1.03]">
              Bawa jadwal jemput terukur ke kawasan atau kota Anda
            </h1>

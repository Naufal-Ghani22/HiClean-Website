import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { FormDaftarRt } from '@/komponen/FormDaftarRt';
import { PanelPublik } from '@/komponen/PanelPublik';
import heroKomunitas from '@/public/gambar/hero-komunitas.jpg';

export const metadata: Metadata = { title: 'Daftarkan Wilayah' };

export default function DaftarRt() {
  return (
    <PanelPublik
      judul="Daftarkan wilayah"
      keterangan="Untuk pengelola RT/RW, klaster perumahan, atau kawasan yang ingin mengatur jadwal penjemputan terjadwal."
      sisi={
        <div className="relative h-full w-full overflow-hidden">
          <Image
            src={heroKomunitas}
            alt="Kawasan hunian dengan sistem pengelolaan material ECOVA"
            fill
            unoptimized
            sizes="55vw"
            className="object-cover"
          />

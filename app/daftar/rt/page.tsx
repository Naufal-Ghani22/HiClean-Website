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
          <div className="absolute inset-0 bg-gradient-to-t from-[#071e15]/85 via-[#071e15]/25 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-end p-12 lg:p-14">
            <p className="text-[13px] font-semibold tracking-wide text-pucuk">Aktivasi Wilayah</p>
            <p className="mt-2 max-w-[34ch] text-[22px] leading-snug font-semibold text-white">
              Pengaturan zona, jadwal petugas, dan laporan wilayah dalam satu akses pengelola.
            </p>
          </div>
        </div>
      }
    >
      <FormDaftarRt />
      <p className="mt-6 border-t border-garis pt-5 text-[15px] text-abu">
        Sudah memiliki akun pengelola?{' '}
        <Link href="/masuk" className="font-semibold text-hutan transition-colors hover:text-rimba">
          Masuk
        </Link>
      </p>
    </PanelPublik>
  );
}

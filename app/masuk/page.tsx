import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { FormMasuk } from '@/komponen/FormMasuk';
import { PanelPublik } from '@/komponen/PanelPublik';
import kantorEcova from '@/public/gambar/kantor-ecova.jpg';

export const metadata: Metadata = { title: 'Masuk' };

export default function Masuk() {
  return (
    <PanelPublik
      judul="Masuk ke akun"
      keterangan="Akses jadwal penjemputan, nota transaksi, dan laporan wilayah Anda."
      sisi={
        <div className="relative h-full w-full overflow-hidden">
          <Image
            src={kantorEcova}
            alt="Ruang operasional PT Ecova Lingkungan Nusantara"
            fill
            unoptimized
            sizes="55vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071e15]/85 via-[#071e15]/20 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-end p-12 lg:p-14">
            <p className="text-[13px] font-semibold tracking-wide text-pucuk">PT Ecova Lingkungan Nusantara</p>
            <p className="mt-2 max-w-[34ch] text-[22px] leading-snug font-semibold text-white">
              Pengelolaan material terpilah yang terstruktur untuk warga, mitra, dan pengelola wilayah.
            </p>
          </div>
        </div>
      }
    >
      <FormMasuk />
      <div className="mt-8 grid gap-2.5 border-t border-garis pt-6 text-[15px] text-abu">
        <p>
          Belum punya akun?{' '}
          <Link href="/daftar" className="font-semibold text-hutan transition-colors hover:text-rimba">
            Daftar akun warga
          </Link>
        </p>
        <p>
          Pengelola wilayah atau kawasan?{' '}
          <Link href="/daftar/rt" className="font-semibold text-hutan transition-colors hover:text-rimba">
            Daftarkan wilayah
          </Link>
        </p>
      </div>
    </PanelPublik>
  );
}

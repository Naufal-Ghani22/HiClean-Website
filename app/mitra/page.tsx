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
            <p className="mt-5 max-w-[48ch] text-[18px] leading-relaxed text-abu">
              Selain gratis untuk warga dan pengurus RT, ECOVA bermitra dengan pengelola properti, pemerintah daerah, dan industri daur ulang untuk membangun rantai pasok sirkular yang bisa diaudit.
            </p>

            <div className="mt-10 grid gap-5">
              {MANFAAT.map((m) => {
                const Ikon = m.ikon;
                return (
                  <div key={m.judul} className="flex items-start gap-4 rounded-besar border border-garis bg-white p-5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-sedang bg-embun text-hutan">
                      <Ikon weight="duotone" size={24} />
                    </span>
                    <div>
                      <h2 className="text-[20px]">{m.judul}</h2>
                      <p className="mt-1 text-[15px] leading-relaxed text-abu">{m.isi}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-semibold text-abu">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle weight="fill" size={16} className="text-daun" /> Onboarding pilot 14 hari
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle weight="fill" size={16} className="text-daun" /> Unduh laporan tabel Excel siap periksa
              </span>
            </div>
          </div>

          <FormMitra awalSegmen={awalSegmen} />
        </div>
      </main>
      <KakiPerusahaan denganCta={false} />
    </>
  );
}

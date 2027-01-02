import type { Metadata } from 'next';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { FormMitra } from '@/komponen/muka/FormMitra';
import { KakiSitus } from '@/komponen/muka/KakiSitus';

export const metadata: Metadata = { title: 'Kerja sama', description: 'Kerja sama ECOVA untuk pengelola kawasan, pemerintah daerah, dan industri daur ulang.' };

const PIHAK = [
  ['Pengelola kawasan', 'Semua klaster memakai jadwal yang sama rapinya, dan kedatangan petugasnya bisa dicek.'],
  ['Pemerintah daerah', 'Berat barang yang terangkut dari tiap gang berasal dari nota, jadi bisa ditelusuri.'],
  ['Industri daur ulang', 'Tanda dari warga masuk sebelum hari jemput, jadi perkiraan muatannya sudah ada lebih awal.'],
];

export default async function Mitra({ searchParams }: { searchParams: Promise<{ segmen?: string }> }) {
  const { segmen } = await searchParams;
  return (
    <>
      <BilahAtas />
      <main className="px-5 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-20">
          <div>
            <h1 className="max-w-[13ch] text-[clamp(38px,5.4vw,68px)] leading-[1]">Bawa jadwal tetap ke kawasanmu</h1>
            <dl className="mt-10 grid gap-6">{PIHAK.map(([n, i]) => <div key={n}><dt className="text-[20px] font-bold">{n}</dt><dd className="mt-1 max-w-[48ch] text-[17px] text-abu">{i}</dd></div>)}</dl>
          </div>
          <FormMitra awal={segmen === 'pemda' || segmen === 'offtaker' ? segmen : 'kawasan'} />
        </div>
      </main>
      <KakiSitus ajakan={false} />
    </>
  );
}

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { BilahContoh } from '@/komponen/BilahContoh';
import { PenampungKabar } from '@/komponen/dasar/Kabar';
import { Navigasi } from '@/komponen/Navigasi';
import { Segarkan } from '@/komponen/Segarkan';
import { keadaanContoh } from '@/lib/data/contoh';
import { notaBelumDibuka } from '@/lib/data/warga';
import { pengguna } from '@/lib/sesi';
import { hariTanggal, jamIndo } from '@/lib/waktu';

const LABEL_PERAN = {
  warga: 'Penghuni / Warga',
  pengepul: 'Mitra Pengumpul',
  pengelola: 'Pengelola Wilayah',
} as const;

export default async function KerangkaAplikasi({ children }: { children: ReactNode }) {
  const p = await pengguna();
  if (!p) redirect('/masuk');
  const contoh = await keadaanContoh(p);
  const baru = p.peran === 'warga' ? await notaBelumDibuka(p) : 0;
  const h = await headers();
  const asal = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
  const tempat = p.nama_gang ? `${p.nama_gang} No. ${p.no_rumah}` : p.nama_wilayah;
  const inisial = p.nama
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <PenampungKabar>
      {contoh && <BilahContoh {...contoh} peran={p.peran} jam={`${hariTanggal(p.hariIni)} | ${jamIndo(p.sekarang)}`} ruang={p.wilayah_id} asal={asal} />}
      <div className="flex min-h-dvh bg-[#f4f6fa]">
        <Navigasi peran={p.peran} nama={p.nama} tempat={tempat} notaBaru={baru} contoh={!!contoh} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="tanpa-cetak hidden h-16 items-center justify-between border-b border-garis bg-white px-8 lg:flex">
            <div className="flex items-center gap-3 text-[13px]">
              <span className="rounded-full border border-garis bg-[#f4f6fa] px-3 py-1 font-semibold text-tinta">
                {p.nama_wilayah}
              </span>
              <span className="text-abu">{LABEL_PERAN[p.peran]}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-full border border-garis bg-[#f4f6fa] py-1 pr-3.5 pl-1.5">
                <span className="grid size-7 place-items-center rounded-full bg-hutan text-[11px] font-bold text-white">
                  {inisial}
                </span>
                <span className="text-[13px] font-semibold text-tinta">{p.nama}</span>
              </div>
            </div>
          </div>

          <main className="mx-auto w-full max-w-[1200px] min-w-0 flex-1 px-5 pt-6 pb-32 sm:px-8 lg:px-10 lg:pt-8 lg:pb-16">
            {children}
          </main>
        </div>
      </div>
      <Segarkan />
    </PenampungKabar>
  );
}

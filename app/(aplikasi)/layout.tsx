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

export default async function KerangkaAplikasi({ children }: { children: ReactNode }) {
  const p = await pengguna();
  if (!p) redirect('/masuk');
  const contoh = await keadaanContoh(p);
  const baru = p.peran === 'warga' ? await notaBelumDibuka(p) : 0;
  const h = await headers();
  const asal = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
  return (
    <PenampungKabar>
      {contoh && <BilahContoh {...contoh} peran={p.peran} jam={`${hariTanggal(p.hariIni)} | ${jamIndo(p.sekarang)}`} ruang={p.wilayah_id} asal={asal} />}
      <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col lg:flex-row">
        <Navigasi peran={p.peran} nama={p.nama} tempat={p.nama_gang ? `${p.nama_gang} No. ${p.no_rumah}` : p.nama_wilayah} notaBaru={baru} contoh={!!contoh} />
        <main className="min-w-0 flex-1 px-5 pt-6 pb-32 sm:px-8 lg:px-12 lg:pt-10 lg:pb-16">{children}</main>
      </div>
      <Segarkan />
    </PenampungKabar>
  );
}

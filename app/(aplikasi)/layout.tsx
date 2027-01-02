import { redirect } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';
import { BilahContoh } from '@/komponen/BilahContoh';
import { PenampungKabar } from '@/komponen/dasar/Kabar';
import { Navigasi } from '@/komponen/Navigasi';
import { Segarkan } from '@/komponen/Segarkan';
import { TerapkanPreferensi } from '@/komponen/TerapkanPreferensi';
import { keadaanContoh } from '@/lib/data/contoh';
import { laporanTerbuka } from '@/lib/data/rt';
import { notaBelumDibuka } from '@/lib/data/warga';
import { pengguna } from '@/lib/sesi';
import { hariTanggal, jamIndo } from '@/lib/waktu';

export default async function KerangkaAplikasi({ children }: { children: ReactNode }) {
  const p = await pengguna();
  if (!p) redirect('/masuk');
  const contoh = await keadaanContoh(p);
  const baru: Record<string, number> = p.peran === 'warga' ? { '/warga/nota': await notaBelumDibuka(p) } : p.peran === 'pengelola' ? { '/rt/laporan': await laporanTerbuka(p) } : {};
  return (
    <PenampungKabar>
      <div style={{ '--bilah': contoh ? '60px' : '0px' } as CSSProperties}>
        {contoh && <BilahContoh {...contoh} peran={p.peran} jam={`${hariTanggal(p.hariIni)} | ${jamIndo(p.sekarang)}`} ruang={p.wilayah_id} />}
        <div className="flex min-h-[calc(100dvh-var(--bilah))] flex-col lg:flex-row">
          <Navigasi peran={p.peran} nama={p.nama} tempat={p.nama_gang ? `${p.nama_gang} No. ${p.no_rumah}` : p.nama_wilayah} baru={baru} />
          <main className="mx-auto w-full max-w-[1240px] min-w-0 flex-1 px-5 pt-6 pb-32 sm:px-8 lg:px-12 lg:pt-10 lg:pb-16">{children}</main>
        </div>
      </div>
      <Segarkan />
      <TerapkanPreferensi />
    </PenampungKabar>
  );
}

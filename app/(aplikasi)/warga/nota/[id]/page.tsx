import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { LembarNota } from '@/komponen/Nota';
import { LaporNota, TandaiDibuka } from '@/komponen/warga/LaporNota';
import { SetujuNota } from '@/komponen/warga/SetujuNota';
import { bacaNota, uuidSah } from '@/lib/data/umum';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Rincian nota' };

export default async function RincianNota({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await wajib('warga');
  const n = uuidSah(id) ? await bacaNota(p, id) : null;
  if (!n) notFound();
  return (
    <div className="max-w-[460px] lg:max-w-[980px]">
      <KepalaHalaman judul={n.dibuka_pada ? 'Nota' : 'Nota baru untukmu'} kembali={{ ke: '/warga/nota', nama: 'Semua nota' }} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[460px_1fr] lg:items-start lg:gap-14">
        <LembarNota n={n} animasi={!n.dibuka_pada} />
        <div>
          <SetujuNota setoranId={n.id} />
          <LaporNota setoran={n.id} laporan={n.laporan} />
        </div>
      </div>
      {!n.dibuka_pada && <TandaiDibuka id={n.id} />}
    </div>
  );
}

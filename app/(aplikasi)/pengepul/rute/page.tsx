import { MapTrifold } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArenaRute } from '@/komponen/arena/ArenaRute';
import { Kosong } from '@/komponen/dasar/Halaman';
import { arenaHari } from '@/lib/data/arena';
import { ruteDepan } from '@/lib/data/pengepul';
import { wajib } from '@/lib/sesi';
import { jamIndo, namaPilihan } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Rute' };

/** Peta memenuhi layar. Di HP ia menempel ke tepi dan berhenti tepat di atas bilah menu. */
export default async function Rute({ searchParams }: { searchParams: Promise<{ hari?: string }> }) {
  const p = await wajib('pengepul');
  const semua = await ruteDepan(p);
  const hari = [...new Set(semua.map((k) => k.tanggal))];
  if (!hari.length) return <div className="max-w-[720px]"><Kosong ikon={<MapTrifold weight="fill" size={32} />} judul="Belum ada rute">Denahnya muncul setelah pengelola memasang gang untukmu.</Kosong></div>;
  const diminta = (await searchParams).hari;
  const pilih = hari.find((h) => h === diminta) ?? hari[0]!;
  const rute = semua.filter((k) => k.tanggal === pilih);
  const arena = await arenaHari(p, pilih, (id) => `/pengepul/gang/${id}`);
  return (
    <div className="-mx-5 -mt-6 -mb-32 h-[calc(100dvh-var(--bilah)-63px-env(safe-area-inset-bottom))] sm:-mx-8 lg:mx-0 lg:-mt-4 lg:-mb-8 lg:h-[calc(100dvh-var(--bilah)-56px)]">
      <ArenaRute {...arena} penuh keterangan={`Denah rute: ${rute.map((k) => `${k.gang} pukul ${jamIndo(k.jam)}`).join(', ')}.`}
        kepala={
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
            <h1 className="text-[21px]">Rute</h1>
            <nav aria-label="Pilih hari" className="flex gap-1.5">
              {hari.map((h) => <Link key={h} href={`/pengepul/rute?hari=${h}`} aria-current={h === pilih ? 'page' : undefined} className={`inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-bold transition-colors ${h === pilih ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'}`}>{namaPilihan(h, p.hariIni)}</Link>)}
            </nav>
          </div>
        } />
    </div>
  );
}

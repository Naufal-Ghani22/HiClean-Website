import { ArrowsClockwise, Check, Minus, X } from '@phosphor-icons/react/dist/ssr';
import type { Kunjungan } from '@/lib/data/umum';
import { bacaStatus } from '@/lib/kunjungan';
import { hariTanggal, tanggalPendek } from '@/lib/waktu';

export type Hadir = 'datang' | 'diganti' | 'tidak';
export const bacaHadir = (k: Pick<Kunjungan, 'tiba_pada' | 'diganti'>): Hadir => (!k.tiba_pada ? 'tidak' : k.diganti ? 'diganti' : 'datang');

const RUPA: Record<Hadir, { lencana: string; kotak: string; ikon: React.ReactNode }> = {
  datang: { lencana: 'bg-embun text-hutan', kotak: 'bg-daun text-white', ikon: <Check weight="bold" size={18} /> },
  diganti: { lencana: 'bg-kuning-muda text-[#6b4a00]', kotak: 'bg-kuning text-kopi', ikon: <ArrowsClockwise weight="bold" size={18} /> },
  tidak: { lencana: 'bg-bata-muda text-bata', kotak: 'bg-bata text-white', ikon: <X weight="bold" size={18} /> },
};

export const sebutHadir = (k: Pick<Kunjungan, 'tiba_pada' | 'diganti' | 'pengepul'>): string => {
  const h = bacaHadir(k);
  return h === 'datang' ? 'Datang' : h === 'diganti' ? `Diganti ${k.pengepul}` : 'Tidak datang';
};

export function LencanaHadir({ k }: { k: Kunjungan }) {
  return <span className={`inline-block rounded-kecil px-3 py-1.5 text-[15px] font-bold whitespace-nowrap ${RUPA[bacaHadir(k)].lencana}`}>{sebutHadir(k)}</span>;
}

/** Deret kedatangan terakhir, yang lama di kiri. */
export function DeretHadir({ riwayat, sekarang, kecil = false }: { riwayat: Kunjungan[]; sekarang: Date; kecil?: boolean }) {
  return (
    <ol className={`flex ${kecil ? 'gap-1' : 'gap-1.5 sm:gap-2'}`}>
      {riwayat.map((k) => {
        const jalan = bacaStatus(k, sekarang) === 'hari_ini';
        const h = RUPA[bacaHadir(k)];
        const teks = `${hariTanggal(k.tanggal)}: ${sebutHadir(k)}`;
        return (
          <li key={k.id} className="min-w-0 flex-1 text-center" title={teks}>
            <span className={`mx-auto grid place-items-center ${kecil ? 'size-6 rounded-[7px] [&_svg]:size-3.5' : 'aspect-square w-full max-w-11 rounded-[12px]'} ${jalan ? 'bg-garis text-abu' : h.kotak}`}>
              {jalan ? <Minus weight="bold" size={18} /> : h.ikon}
              <span className="sr-only">{teks}</span>
            </span>
            {!kecil && <span aria-hidden="true" className="mt-1.5 block text-[12px] leading-tight font-semibold text-abu sm:text-[13px]">{tanggalPendek(k.tanggal).replace(' ', '\n').split('\n').map((t, i) => <span key={i} className="block">{t}</span>)}</span>}
          </li>
        );
      })}
    </ol>
  );
}

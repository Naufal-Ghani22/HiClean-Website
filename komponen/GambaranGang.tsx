import { Denah, type RumahDenah } from './Denah';

const RUMAH: RumahDenah[] = [
  { no: 1, status: 'selesai' }, { no: 3, status: 'terdaftar' }, { no: 4, status: 'selesai' }, { no: 7, status: 'menandai', kantong: 3, saya: true },
  { no: 9, status: 'terdaftar' }, { no: 10, status: 'menandai', kantong: 1 }, { no: 12, status: 'menandai', kantong: 2 }, { no: 14, status: 'terdaftar' },
];

/** Plang besar dan denah gang untuk sisi halaman masuk dan daftar. */
export function GambaranGang({ nama, utama, rinci, rumah = 14 }: { nama: string; utama: string; rinci?: string; rumah?: number }) {
  return (
    <div className="sticky top-0 flex h-dvh flex-col justify-between p-12 xl:p-16">
      <div>
        <span key={nama} className="plang plang-terang animasi-timbul text-[clamp(26px,2.9vw,40px)]">{nama}</span>
        <p className="font-rambu mt-9 text-[clamp(40px,4.6vw,66px)] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance" aria-live="polite">{utama}</p>
        {rinci && <p className="mt-4 max-w-[36ch] text-[19px] text-white/85">{rinci}</p>}
      </div>
      <div aria-hidden="true" inert><Denah jumlah={rumah} rumah={RUMAH.filter((r) => r.no <= rumah)} status="tiba" latar="gelap" keterangan="Denah gang" /></div>
    </div>
  );
}

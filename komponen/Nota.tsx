import { angka, kg, rupiah } from '@/lib/angka';
import type { Nota } from '@/lib/data/umum';
import { hariTanggal, jamIndo } from '@/lib/waktu';
import { IkonBarang } from './dasar/IkonBarang';

/** Nota dicetak seperti lembar sobekan: uangnya dulu, baru rinciannya. */
export function LembarNota({ n, animasi = false }: { n: Nota; animasi?: boolean }) {
  return (
    <article aria-label={`Nota ${n.nomor}`} className={`sobek mx-auto w-full max-w-[460px] bg-white px-6 py-10 sm:px-9 ${animasi ? 'animasi-cetak' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="plang text-[14px]">{n.gang}</span>
        <span className="pt-1 font-bold">No. {n.no_rumah}</span>
      </div>
      <p className="angka mt-8 text-[clamp(50px,14vw,66px)]">{rupiah(n.total)}</p>
      <p className="mt-2 text-[17px] text-abu">Dibayar tunai oleh {n.pengepul}</p>
      <ul className="mt-7 border-t-2 border-dashed border-garis">
        {n.item.map((i) => (
          <li key={i.nama} className="flex items-center gap-3.5 border-b border-garis py-3.5">
            <IkonBarang ikon={i.ikon} className="size-10 shrink-0" />
            <span className="min-w-0 flex-1"><b className="block">{i.nama}</b><span className="text-[15px] text-abu">{angka(i.berat_kg)} kg x {rupiah(i.harga_per_kg)}</span></span>
            <b className="angka pt-1 text-[20px]">{rupiah(i.subtotal)}</b>
          </li>
        ))}
      </ul>
      <dl className="mt-5 grid gap-1.5">
        {[['Total berat', kg(n.berat)], ['Waktu', `${hariTanggal(n.tanggal)} | ${jamIndo(n.dibayar_pada)}`], ['Nomor nota', n.nomor]].map(([a, b]) => (
          <div key={a} className="flex justify-between gap-4"><dt className="text-abu">{a}</dt><dd className="text-right font-bold">{b}</dd></div>
        ))}
      </dl>
    </article>
  );
}

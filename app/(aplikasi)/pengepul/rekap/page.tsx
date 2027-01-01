import { ChartBar } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IkonBarang } from '@/komponen/dasar/IkonBarang';
import { KARTU } from '@/komponen/dasar/gaya';
import { Kosong, KepalaHalaman } from '@/komponen/dasar/Halaman';
import { angka, kg, rupiah } from '@/lib/angka';
import { rekapPengepul } from '@/lib/data/pengepul';
import { wajib } from '@/lib/sesi';
import { hariTanggal, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Rekap' };

export default async function Rekap({ searchParams }: { searchParams: Promise<{ tanggal?: string }> }) {
  const p = await wajib('pengepul');
  const { hari, pilih, jenis, nota } = await rekapPengepul(p, (await searchParams).tanggal);
  if (!pilih) return <div className="max-w-[760px]"><KepalaHalaman judul="Rekap" /><Kosong ikon={<ChartBar weight="fill" size={32} />} judul="Belum ada yang ditimbang">Setelah nota pertama tersimpan, berat dan uangnya dijumlahkan di sini.</Kosong></div>;
  const puncak = Math.max(...jenis.map((j) => j.berat));
  return (
    <div>
      <nav aria-label="Pilih tanggal" className="-mx-5 mb-8 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
        <ul className="flex gap-2">
          {hari.map((h) => <li key={h.tanggal}><Link href={`/pengepul/rekap?tanggal=${h.tanggal}`} scroll={false} aria-current={h.tanggal === pilih.tanggal ? 'true' : undefined} className={`inline-flex min-h-12 items-center rounded-[14px] px-4.5 font-bold whitespace-nowrap ${h.tanggal === pilih.tanggal ? 'bg-hutan text-white' : 'bg-white text-tinta hover:bg-embun'}`}>{tanggalPendek(h.tanggal)}</Link></li>)}
        </ul>
      </nav>
      <p className="text-[17px] font-semibold text-abu">{hariTanggal(pilih.tanggal)}</p>
      <h1 className="angka mt-2 text-[clamp(64px,11vw,112px)]">{kg(pilih.berat)}</h1>
      <p className="mt-2 text-[19px]">{rupiah(pilih.rupiah)} dibayarkan ke {pilih.rumah} rumah</p>
      <div className="mt-9 grid gap-8 lg:grid-cols-2 lg:items-start">
        <section>
          <h2 className="mb-3 text-[23px]">Isi muatan</h2>
          <ul className={`${KARTU} grid gap-5 p-5 sm:p-6`}>
            {jenis.map((j) => (
              <li key={j.nama} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3.5">
                <IkonBarang ikon={j.ikon} className="size-11" />
                <span><span className="flex items-baseline justify-between gap-2"><b>{j.nama}</b><span className="text-abu">{angka(j.berat)} kg</span></span><span className="mt-1.5 block h-2.5 rounded-full bg-latar"><i className="block h-full rounded-full bg-daun" style={{ width: `${(j.berat / puncak) * 100}%` }} /></span></span>
                <b className="angka min-w-[92px] pt-1 text-right text-[19px]">{rupiah(j.rupiah)}</b>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-[23px]">Nota</h2>
          <ul className={`${KARTU} divide-y divide-garis px-5`}>
            {nota.map((n) => <li key={n.id} className="flex items-center justify-between gap-4 py-3.5"><span><b className="block">No. {n.no_rumah}, {n.nama}</b><span className="text-abu">{n.gang}</span></span><b className="angka pt-1 text-[19px]">{rupiah(n.total)}</b></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}

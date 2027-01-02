import { CaretDown, ChartBar } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { KARTU } from '@/komponen/dasar/gaya';
import { Bagian, KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { IkonBarang } from '@/komponen/dasar/IkonBarang';
import { kg, rupiah } from '@/lib/angka';
import { hitungEkonomiOfftake } from '@/lib/dampak';
import { rekapPengepul } from '@/lib/data/pengepul';
import { wajib } from '@/lib/sesi';
import { hariTanggal, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Rekap' };

export default async function Rekap({ searchParams }: { searchParams: Promise<{ tanggal?: string }> }) {
  const p = await wajib('pengepul');
  const { hari, pilih, jenis, nota } = await rekapPengepul(p, (await searchParams).tanggal);
  if (!pilih) return <div className="max-w-[720px]"><KepalaHalaman judul="Rekap" /><Kosong ikon={<ChartBar weight="fill" size={32} />} judul="Belum ada yang ditimbang">Setelah nota pertama tersimpan, berat dan uangnya dijumlahkan di sini.</Kosong></div>;
  const puncak = Math.max(...jenis.map((j) => j.berat));
  const jual = hitungEkonomiOfftake(pilih.rupiah);
  return (
    <div>
      <KepalaHalaman judul="Rekap" />
      <nav aria-label="Pilih tanggal" className="-mx-5 mb-6 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <ul className="flex gap-2">
          {hari.map((h) => <li key={h.tanggal}><Link href={`/pengepul/rekap?tanggal=${h.tanggal}`} scroll={false} aria-current={h.tanggal === pilih.tanggal ? 'page' : undefined} className={`inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-bold whitespace-nowrap transition-colors ${h.tanggal === pilih.tanggal ? 'bg-hutan text-white' : 'bg-white hover:bg-embun'}`}>{tanggalPendek(h.tanggal)}</Link></li>)}
        </ul>
      </nav>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="grid gap-7">
          <section className="gradasi-hutan rounded-besar p-6 text-white sm:p-8">
            <p className="font-semibold text-white/85">{hariTanggal(pilih.tanggal)}</p>
            <h2 className="angka mt-4 text-[clamp(56px,15vw,80px)]">{kg(pilih.berat)}</h2>
            <p className="mt-3 text-[17px] text-white/85">Dari {pilih.rumah} rumah, dibayar tunai <b className="text-white">{rupiah(pilih.rupiah)}</b></p>
          </section>
          <Bagian judul="Isi muatan">
            <ul className={`${KARTU} grid gap-5 p-5 sm:p-7`}>
              {jenis.map((j) => (
                <li key={j.nama} className="grid grid-cols-[44px_1fr] items-center gap-x-4">
                  <IkonBarang ikon={j.ikon} className="size-11" />
                  <div>
                    <p className="mb-1.5 flex justify-between gap-3"><b>{j.nama}</b><span className="whitespace-nowrap"><b>{kg(j.berat)}</b> <span className="text-abu">{rupiah(j.rupiah)}</span></span></p>
                    <span className="batang h-2.5" style={{ '--isi': j.berat / puncak } as CSSProperties} />
                  </div>
                </li>
              ))}
            </ul>
          </Bagian>
        </div>
        <div className="grid gap-7">
          <Bagian judul={`${nota.length} nota`}>
            <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
              {nota.map((n) => <li key={n.id} className="flex items-center justify-between gap-4 py-3.5"><span className="min-w-0"><b className="block truncate">No. {n.no_rumah}, {n.nama}</b><span className="text-[15px] text-abu">{n.gang}</span></span><b className="angka pt-1 text-[19px]">{rupiah(n.total)}</b></li>)}
            </ul>
          </Bagian>
          <details className={`${KARTU} group`}>
            <summary className="flex min-h-16 list-none items-center justify-between gap-4 px-5 text-[17px] font-bold sm:px-7 [&::-webkit-details-marker]:hidden">Simulasi jual ke gudang<CaretDown weight="bold" size={18} className="transition-transform duration-200 group-open:rotate-180" /></summary>
            <div className="px-5 pb-6 sm:px-7">
              <dl className="grid gap-3">
                {[['Perkiraan laku di gudang', jual.estimasiJualOfftakerRp], ['Dibayar ke warga', -pilih.rupiah], ['Biaya ECOVA 5%', -jual.marginEkosistemRp]].map(([n, v]) => <div key={n} className="flex justify-between gap-4"><dt className="text-abu">{n}</dt><dd className="font-bold">{Number(v) < 0 ? '-' : ''}{rupiah(Math.abs(Number(v)))}</dd></div>)}
                <div className="flex justify-between gap-4 border-t border-garis pt-3"><dt className="font-bold">Sisa untukmu</dt><dd className="angka text-[24px] text-hutan">{rupiah(jual.marginBersihPengepulRp)}</dd></div>
              </dl>
              <p className="mt-4 text-[15px] text-abu">Hitungan ini memakai asumsi harga gudang 24% di atas harga beli. Harga sebenarnya mengikuti gudang langgananmu.</p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}

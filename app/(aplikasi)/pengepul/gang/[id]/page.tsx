import { CaretRight, Check } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KARTU } from '@/komponen/dasar/gaya';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { Denah } from '@/komponen/Denah';
import { SelesaiGang, TambahRumah } from '@/komponen/pengepul/AksiGang';
import { TombolTiba } from '@/komponen/pengepul/TombolTiba';
import { rupiah } from '@/lib/angka';
import { isiGang, type RumahRute } from '@/lib/data/pengepul';
import { uuidSah } from '@/lib/data/umum';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { jamIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Daftar rumah' };

export default async function DaftarRumah({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await wajib('pengepul');
  const isi = uuidSah(id) ? await isiGang(p, id) : null;
  if (!isi) notFound();
  const { kunjungan: k, rumah } = isi;
  const s = bacaStatus(k, p.sekarang);
  const jalan = s === 'tiba';
  const tujuan = rumah.filter((r) => r.kantong && !r.setoran_id);
  const sudah = rumah.filter((r) => r.setoran_id);
  const lain = rumah.filter((r) => !r.kantong && !r.setoran_id);
  const ke = (r: RumahRute) => `/pengepul/gang/${id}/timbang/${r.id}`;

  const Baris = ({ r }: { r: RumahRute }) => {
    const isiBaris = (
      <>
        <span className={`angka grid size-12 shrink-0 place-items-center rounded-[14px] pt-1 text-[21px] ${r.setoran_id ? 'bg-hutan text-white' : r.kantong ? 'bg-[#3fc877] text-tinta' : 'bg-latar text-abu'}`}>{r.setoran_id ? <Check weight="bold" size={20} className="-mt-1" /> : r.no_rumah}</span>
        <span className="min-w-0 flex-1"><b className="block text-[17px]">No. {r.no_rumah}, {r.nama}</b>{r.jenis && !r.setoran_id && <span className="block truncate text-abu">{r.jenis}</span>}</span>
        {r.setoran_id ? <b className="angka pt-1 text-[19px]">{rupiah(r.total!)}</b> : r.kantong ? <span className="font-semibold whitespace-nowrap">{r.kantong} kantong</span> : null}
        {jalan && <CaretRight weight="bold" size={18} className="shrink-0 text-hutan" />}
      </>
    );
    const gaya = 'flex min-h-[74px] items-center gap-3.5 py-3';
    return <li>{jalan ? <Link href={ke(r)} className={`${gaya} -mx-3 rounded-sedang px-3 transition-colors hover:bg-latar`}>{isiBaris}</Link> : <div className={gaya}>{isiBaris}</div>}</li>;
  };

  return (
    <div>
      <KepalaHalaman kembali={{ ke: '/pengepul', nama: 'Rute' }}
        judul={tujuan.length ? `${tujuan.length} rumah menunggu` : jalan ? 'Semua tanda sudah dilayani' : s === 'selesai' ? 'Gang ini selesai' : 'Belum ada tanda'}
        keterangan={k.tiba_pada ? `${k.gang} | tiba pukul ${jamIndo(k.tiba_pada)}` : k.gang}>
        <span className="plang text-[18px] max-sm:hidden">{k.gang}</span>
      </KepalaHalaman>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,1fr)] lg:items-start">
        <div className="lg:sticky lg:top-[88px]">
          <div className={`${KARTU} p-4 sm:p-7`}>
            <Denah jumlah={k.jumlah_rumah} status={s} keterangan={`Denah ${k.gang}. Pilih nomor rumah untuk menimbang.`}
              rumah={rumah.map((r) => ({ no: r.no_rumah, nama: r.nama, kantong: r.kantong ?? 0, ke: ke(r), status: r.setoran_id ? 'selesai' : r.kantong ? 'menandai' : 'terdaftar' }))}
              bungkus={(r, badan) => (jalan ? <Link href={r.ke!} aria-label={`Timbang rumah nomor ${r.no}, ${r.nama}`} className="block transition-transform hover:-translate-y-0.5">{badan}</Link> : badan)} />
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-abu">
              {[['#3fc877', 'Ada barang'], ['#0f5c42', 'Sudah ditimbang'], ['#c3d8cc', 'Belum menandai']].map(([w, t]) => <li key={t} className="flex items-center gap-2"><i className="size-3.5 rounded-[4px]" style={{ background: w }} />{t}</li>)}
            </ul>
          </div>
          {s === 'hari_ini' && <div className="mt-4"><TombolTiba id={k.id} gang={k.gang} /></div>}
          {jalan && <div className="mt-4 max-lg:hidden"><SelesaiGang id={k.id} sisa={tujuan.length} gang={k.gang} /></div>}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-8">
          {tujuan.length > 0 && <section><h2 className="mb-2.5 text-[23px]">Ada barang</h2><ul className={`${KARTU} divide-y divide-garis px-5`}>{tujuan.map((r) => <Baris key={r.id} r={r} />)}</ul></section>}
          {sudah.length > 0 && <section><h2 className="mb-2.5 text-[23px]">Sudah ditimbang</h2><ul className={`${KARTU} divide-y divide-garis px-5`}>{sudah.map((r) => <Baris key={r.id} r={r} />)}</ul></section>}
          {jalan && (
            <section>
              <h2 className="mb-1 text-[23px]">Rumah lain</h2>
              <p className="mb-3 text-abu">Ada yang lupa menandai? Tetap bisa ditimbang.</p>
              <ul className={`${KARTU} divide-y divide-garis px-5`}>{lain.map((r) => <Baris key={r.id} r={r} />)}<li className="py-3"><TambahRumah kunjungan={k.id} maks={k.jumlah_rumah} /></li></ul>
            </section>
          )}
          {jalan && <div className="lg:hidden"><SelesaiGang id={k.id} sisa={tujuan.length} gang={k.gang} /></div>}
        </div>
      </div>
    </div>
  );
}

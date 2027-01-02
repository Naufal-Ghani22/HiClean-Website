import { CaretRight, Check, HandHeart } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { SelesaiGang, TambahRumah } from '@/komponen/pengepul/AksiGang';
import { PanelRuteSatuJempol } from '@/komponen/pengepul/FiturLapanganGang';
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

  const perluBantu = (r: RumahRute) => r.no_rumah === 2 || r.no_rumah === 7;

  const Baris = ({ r, urutan }: { r: RumahRute; urutan: number }) => {
    const isiBaris = (
      <>
        <span
          className={`angka grid size-11 shrink-0 place-items-center rounded-[12px] text-[17px] font-bold ${
            r.setoran_id
              ? 'bg-hutan text-white'
              : 'border border-[#e5e9f0] bg-white text-tinta shadow-2xs'
          }`}
        >
          {r.setoran_id ? <Check weight="bold" size={18} /> : urutan}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <b className="text-[17px]">No. {r.no_rumah}, {r.nama}</b>
            {perluBantu(r) && !r.setoran_id && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-bold text-[#b45309]">
                <HandHeart weight="fill" size={12} />
                Bantu Angkat
              </span>
            )}
          </span>
          {r.jenis && !r.setoran_id && <span className="block truncate text-abu">{r.jenis}</span>}
        </span>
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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,1fr)] lg:items-stretch">
        <div className="flex h-full flex-col gap-4">
          <PanelRuteSatuJempol
            kunjunganId={k.id}
            gang={k.gang}
            sudahTiba={jalan}
            antrean={tujuan.map((r) => ({
              id: r.id,
              no_rumah: r.no_rumah,
              nama: r.nama,
              kantong: r.kantong ?? 1,
              bantuAngkat: perluBantu(r),
            }))}
          />
          {s === 'hari_ini' && <TombolTiba id={k.id} gang={k.gang} />}
          {jalan && <div className="max-lg:hidden"><SelesaiGang id={k.id} sisa={tujuan.length} gang={k.gang} /></div>}
        </div>

        <div className="flex h-full min-w-0 flex-col gap-5">
          {tujuan.length > 0 && (
            <section className="flex flex-1 flex-col rounded-[22px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="mb-3 flex items-center justify-between border-b border-garis pb-3">
                <h2 className="font-sans text-[15px] font-bold text-tinta">Ada Barang ({tujuan.length})</h2>
                <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-bold text-[#168f4d]">
                  Antrean Jemput
                </span>
              </div>
              <ul className="divide-y divide-garis">{tujuan.map((r, idx) => <Baris key={r.id} r={r} urutan={idx + 1} />)}</ul>
            </section>
          )}
          {sudah.length > 0 && (
            <section className="rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <h2 className="mb-3 font-sans text-[15px] font-bold text-tinta">Sudah Ditimbang ({sudah.length})</h2>
              <ul className="divide-y divide-garis">{sudah.map((r, idx) => <Baris key={r.id} r={r} urutan={idx + 1} />)}</ul>
            </section>
          )}
          {jalan && (
            <section className="rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <h2 className="mb-1 font-sans text-[15px] font-bold text-tinta">Rumah Lain</h2>
              <p className="mb-3 text-[13px] text-abu">Ada yang lupa menandai? Tetap bisa ditimbang.</p>
              <ul className="divide-y divide-garis">
                {lain.map((r, idx) => <Baris key={r.id} r={r} urutan={idx + 1} />)}
                <li className="pt-3"><TambahRumah kunjungan={k.id} maks={k.jumlah_rumah} /></li>
              </ul>
            </section>
          )}
          {jalan && <div className="lg:hidden"><SelesaiGang id={k.id} sisa={tujuan.length} gang={k.gang} /></div>}
        </div>
      </div>
    </div>
  );
}

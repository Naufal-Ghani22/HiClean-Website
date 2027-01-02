import { CaretRight, Check } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { ArenaRute } from '@/komponen/arena/ArenaRute';
import { KARTU, lencana, tombol } from '@/komponen/dasar/gaya';
import { Bagian, KepalaHalaman } from '@/komponen/dasar/Halaman';
import { SelesaiGang, TambahRumah } from '@/komponen/pengepul/AksiGang';
import { KembalikanRumah, Lewati } from '@/komponen/pengepul/Lewati';
import { TombolTiba } from '@/komponen/pengepul/TombolTiba';
import { rupiah } from '@/lib/angka';
import { arenaHari } from '@/lib/data/arena';
import { isiGang, rumahTujuan, type RumahRute } from '@/lib/data/pengepul';
import { uuidSah } from '@/lib/data/umum';
import { sebutJarak } from '@/lib/jarak';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { hariTanggal, jamIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Daftar rumah' };

const Permintaan = ({ r, gelap = false }: { r: RumahRute; gelap?: boolean }) => {
  const isi = [r.bantu && 'Bantu angkat', r.titip && `Titip di No. ${r.titip}`].filter(Boolean) as string[];
  return isi.length ? <span className="flex flex-wrap gap-1.5">{isi.map((t) => <span key={t} className={lencana('perhatian', gelap ? 'text-[14px]' : '')}>{t}</span>)}</span> : null;
};

export default async function DaftarRumah({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await wajib('pengepul');
  const isi = uuidSah(id) ? await isiGang(p, id) : null;
  if (!isi) notFound();
  const { kunjungan: k, rumah } = isi;
  const s = bacaStatus(k, p.sekarang);
  const jalan = s === 'tiba';
  const tujuan = rumahTujuan(rumah);
  const sudah = rumah.filter((r) => r.setoran_id);
  const dilewati = rumah.filter((r) => r.lewat && !r.setoran_id);
  const lain = rumah.filter((r) => !r.kantong && !r.setoran_id && !r.lewat);
  const berikut = jalan ? tujuan[0] : undefined;
  const antre = berikut ? tujuan.slice(1) : tujuan;
  const ke = (r: RumahRute) => `/pengepul/gang/${id}/timbang/${r.id}`;
  const hari = await arenaHari(p, k.tanggal, () => undefined);
  const jumlah = sudah.length + tujuan.length;

  const Baris = ({ r }: { r: RumahRute }) => {
    const isiBaris = (
      <>
        <span className={`angka grid size-11 shrink-0 place-items-center rounded-kecil pt-1 text-[19px] ${r.setoran_id ? 'bg-hutan text-white' : 'bg-embun text-hutan'}`}>{r.no_rumah}</span>
        <span className="grid min-w-0 flex-1 gap-1"><b className="text-[17px] leading-tight"><span className="sr-only">No. {r.no_rumah}, </span>{r.nama}</b>{!r.setoran_id && (r.jenis || r.patokan) && <span className="truncate text-abu">{r.jenis || r.patokan}</span>}{!r.setoran_id && <Permintaan r={r} />}</span>
        {r.setoran_id ? <b className="angka pt-1 text-[19px]">{rupiah(r.total!)}</b> : r.kantong ? <span className="font-semibold whitespace-nowrap">{r.kantong} kantong</span> : null}
        {jalan && <CaretRight weight="bold" size={18} className="maju shrink-0 text-abu" />}
      </>
    );
    const gaya = 'flex min-h-[72px] items-center gap-3.5 rounded-sedang px-3 py-3';
    return <li>{jalan ? <Link href={ke(r)} className={`${gaya} transition-colors hover:bg-latar`}>{isiBaris}</Link> : <div className={gaya}>{isiBaris}</div>}</li>;
  };
  const DAFTAR = `${KARTU} px-2 py-2 sm:px-4`;

  return (
    <div>
      <KepalaHalaman kembali={{ ke: '/pengepul', nama: 'Jemput' }} judul={k.gang}
        keterangan={k.tiba_pada ? `Tiba ${jamIndo(k.tiba_pada)}${k.tiba_jarak_m !== null ? `, ${sebutJarak(k.tiba_jarak_m)} dari titik gang` : ''}` : `${hariTanggal(k.tanggal)}, ${jamIndo(k.jam)}`} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-8">
        <div className="grid gap-7">
          {s === 'hari_ini' && <TombolTiba id={k.id} gang={k.gang} pakaiLokasi={k.berlokasi} />}

          {jalan && (
            <section className="gradasi-hutan rounded-besar p-6 text-white sm:p-7">
              {jumlah > 0 && (
                <div className="mb-5">
                  <p className="mb-2 flex justify-between font-semibold text-white/85"><span>{sudah.length} dari {jumlah} rumah</span>{tujuan.length > 0 && <span>{tujuan.length} lagi</span>}</p>
                  <span className="batang h-2.5 bg-white/20" style={{ '--isi': sudah.length / jumlah } as CSSProperties} />
                </div>
              )}
              {berikut ? (
                <>
                  <h2 className="text-[clamp(28px,7.4vw,36px)]">No. {berikut.no_rumah}, {berikut.nama}</h2>
                  <p className="mt-1.5 text-[17px] text-white/85">{berikut.kantong} kantong{berikut.jenis ? `, ${berikut.jenis.toLowerCase()}` : ''}</p>
                  {berikut.patokan && <p className="mt-0.5 text-[17px] text-white/85">{berikut.patokan}</p>}
                  {(berikut.bantu || berikut.titip) && <div className="mt-3.5"><Permintaan r={berikut} gelap /></div>}
                  {berikut.catatan && <p className="mt-3.5 rounded-sedang bg-white/10 px-4 py-3">{berikut.catatan}</p>}
                  <div className="mt-5 grid grid-cols-[1.6fr_1fr] gap-2.5">
                    <Link href={ke(berikut)} className={tombol('aksi')}>Timbang</Link>
                    <Lewati key={berikut.id} kunjungan={id} warga={berikut.id} nama={berikut.nama} />
                  </div>
                </>
              ) : (
                <>
                  <h2 className="flex items-center gap-3 text-[27px]">{sudah.length > 0 && <Check weight="bold" size={28} className="text-pucuk" />}{sudah.length ? 'Semua tanda sudah dilayani' : 'Belum ada tanda di gang ini'}</h2>
                  <p className="mt-1.5 text-white/85">{sudah.length ? 'Cek rumah lain di bawah sebelum menutup gang.' : 'Ada yang keluar membawa barang? Pilih rumahnya di bawah.'}</p>
                </>
              )}
            </section>
          )}

          {antre.length > 0 && <Bagian judul={berikut ? 'Setelah itu' : 'Ada barang'}><ul className={DAFTAR}>{antre.map((r) => <Baris key={r.id} r={r} />)}</ul></Bagian>}
          {!jalan && s !== 'selesai' && !tujuan.length && <p className={`${KARTU} p-6 text-abu`}>Belum ada yang menandai. Gang ini tetap kamu datangi, karena sebagian warga baru keluar saat kamu lewat.</p>}
          {dilewati.length > 0 && (
            <Bagian judul="Dilewati"><ul className={`${KARTU} divide-y divide-garis px-5`}>{dilewati.map((r) => <li key={r.id} className="flex items-center justify-between gap-4 py-4"><span className="min-w-0"><b className="block">No. {r.no_rumah}, {r.nama}</b><span className="text-abu">{r.lewat}</span></span>{jalan && <KembalikanRumah kunjungan={id} warga={r.id} />}</li>)}</ul></Bagian>
          )}
          {jalan && (
            <Bagian judul="Rumah lain"><ul className={DAFTAR}>{lain.map((r) => <Baris key={r.id} r={r} />)}<li className="px-3 py-2"><TambahRumah kunjungan={k.id} maks={k.jumlah_rumah} /></li></ul></Bagian>
          )}
          {sudah.length > 0 && <Bagian judul="Sudah ditimbang"><ul className={DAFTAR}>{sudah.map((r) => <Baris key={r.id} r={r} />)}</ul></Bagian>}
          {jalan && <SelesaiGang id={k.id} sisa={tujuan.length} gang={k.gang} />}
        </div>

        <div className="max-lg:order-first lg:sticky lg:top-[calc(var(--bilah)+32px)]">
          <ArenaRute {...hari} fokus={k.gang_id} sasaran={berikut ? { gang: k.gang_id, no: berikut.no_rumah } : null} kartu={false} tinggi="h-[230px] sm:h-[460px]"
            keterangan={`Denah ${k.gang}. ${tujuan.length ? `Rumah yang ada barang: nomor ${tujuan.map((r) => r.no_rumah).join(', ')}.` : 'Tidak ada rumah yang menunggu.'}`} />
        </div>
      </div>
    </div>
  );
}

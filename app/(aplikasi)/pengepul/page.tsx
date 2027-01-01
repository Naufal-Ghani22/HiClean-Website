import { CaretRight, Check, Truck } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { KARTU, tombol } from '@/komponen/dasar/gaya';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { Pickup } from '@/komponen/dasar/Logo';
import { TombolBerhalangan } from '@/komponen/pengepul/TombolBerhalangan';
import { TombolTiba } from '@/komponen/pengepul/TombolTiba';
import { rupiah } from '@/lib/angka';
import { ruteDepan, type PerhentianRute } from '@/lib/data/pengepul';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib, type Pengguna } from '@/lib/sesi';
import { awalBesar, hariTanggal, jamIndo, NAMA_HARI, hariKe } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Rute jemput' };

const isiGang = (k: PerhentianRute) => (k.rumah ? `${k.rumah} rumah | ${k.kantong} kantong` : 'Belum ada tanda');

function Perhentian({ k, p, akhir, giliran }: { k: PerhentianRute; p: Pengguna; akhir: boolean; giliran: boolean }) {
  const s = bacaStatus(k, p.sekarang);
  const bisaBuka = s === 'tiba' || s === 'selesai';
  const isi = (
    <>
      <span className="flex items-center justify-between gap-3">
        <span className="plang text-[16px]">{k.gang}</span>
        <span className="angka pt-1 text-[23px]">{jamIndo(k.jam)}</span>
      </span>
      <span className="mt-4 flex items-end justify-between gap-3">
        <span>
          <b className="block text-[18px]">{s === 'selesai' ? `${k.sudah} rumah, ${rupiah(k.rupiah)}` : s === 'tiba' ? `${k.sudah} dari ${Math.max(k.rumah, k.sudah)} rumah selesai` : isiGang(k)}</b>
          <span className="text-abu">{s === 'selesai' ? 'Selesai' : s === 'tiba' ? `Tiba pukul ${jamIndo(k.tiba_pada!)}` : k.rumah === 0 ? 'Tetap lewat' : k.diganti ? `Menggantikan ${k.pengepul_tetap}` : `${k.jumlah_rumah} rumah di gang ini`}</span>
        </span>
        {bisaBuka && <CaretRight weight="bold" size={20} className="mb-1 text-hutan" />}
      </span>
    </>
  );
  return (
    <li className="relative pl-[58px]">
      {!akhir && <span aria-hidden="true" className={`absolute top-9 -bottom-9 left-[17px] w-[14px] ${s === 'selesai' ? 'bg-hutan' : 'bg-[#cfddd5]'}`}><i className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2" style={{ background: `repeating-linear-gradient(${s === 'selesai' ? '#7fe3a4' : '#fff'} 0 10px, transparent 10px 20px)` }} /></span>}
      <span aria-hidden="true" className={`absolute top-4 left-0 grid size-12 place-items-center rounded-full ring-[5px] ring-latar ${s === 'selesai' ? 'bg-hutan text-pucuk' : giliran ? 'bg-kuning text-kopi' : 'bg-[#cfddd5] text-hutan'}`}>
        {s === 'selesai' ? <Check weight="bold" size={22} /> : giliran ? <Pickup badan="#2b1f00" muatan={null} className="-mt-2 w-8" /> : <span className="size-3 rounded-full bg-white" />}
      </span>
      {bisaBuka ? <Link href={`/pengepul/gang/${k.id}`} className={`${KARTU} block p-5 transition-colors hover:bg-embun`}>{isi}</Link> : <div className={`${KARTU} p-5`}>{isi}</div>}
      {giliran && s === 'hari_ini' && <div className="mt-3"><TombolTiba id={k.id} gang={k.gang} /></div>}
      {giliran && s === 'tiba' && <Link href={`/pengepul/gang/${k.id}`} className={tombol('utama', 'besar', 'mt-3 w-full')}>Lanjut menimbang</Link>}
    </li>
  );
}

export default async function Rute() {
  const p = await wajib('pengepul');
  const semua = await ruteDepan(p);
  const hari = [...new Set(semua.map((k) => k.tanggal))];
  const utama = hari[0];
  const rute = semua.filter((k) => k.tanggal === utama);
  const hariIni = utama === p.hariIni;
  const giliran = hariIni ? rute.find((k) => !k.selesai_pada && !k.berhalangan_pada)?.id : undefined;
  const rumah = rute.reduce((a, k) => a + Math.max(k.rumah, k.sudah), 0);
  const kantong = rute.reduce((a, k) => a + k.kantong, 0);
  const beres = hariIni && rute.length > 0 && rute.every((k) => k.selesai_pada);

  if (!utama) {
    return (
      <div className="max-w-[760px]">
        <KepalaHalaman judul="Rute jemput" />
        <Kosong ikon={<Truck weight="fill" size={32} />} judul="Belum ada rute minggu ini">Begitu pengelola RT memasang jadwal untukmu, gang dan jamnya muncul di sini.</Kosong>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] lg:items-start">
      <section aria-label="Rute">
        <KepalaHalaman judul={beres ? 'Rute hari ini selesai' : `${hariIni ? `${NAMA_HARI[hariKe(utama)]} ini` : NAMA_HARI[hariKe(utama)]}, ${rumah} rumah`}
          keterangan={beres ? `${rute.reduce((a, k) => a + k.sudah, 0)} rumah dilayani, ${rupiah(rute.reduce((a, k) => a + k.rupiah, 0))} dibayarkan.` : `${rute.length} gang | sekitar ${kantong} kantong`} />
        <ol className="grid gap-5">{rute.map((k, i) => <Perhentian key={k.id} k={k} p={p} akhir={i === rute.length - 1} giliran={k.id === giliran} />)}</ol>
        {beres && <Link href="/pengepul/rekap" className={tombol('utama', 'besar', 'mt-6 w-full')}>Lihat rekap hari ini</Link>}
      </section>

      <aside className="grid gap-8 lg:pt-2">
        {!beres && rute.some((k) => !k.tiba_pada) && (
          <section className="rounded-besar bg-embun p-6">
            <h2 className="text-[22px]">{rute.some((k) => k.berhalangan_pada) ? 'Kamu sudah memberi tahu' : 'Tidak bisa berangkat?'}</h2>
            <p className="mt-1.5 text-abu">{rute.some((k) => k.berhalangan_pada) ? 'Pengelola RT sedang mencari pengganti untuk rute ini.' : 'Beri tahu lebih awal supaya pengelola RT sempat menunjuk pengganti.'}</p>
            <TombolBerhalangan id={rute.filter((k) => !k.tiba_pada).map((k) => k.id)} ya={!rute.some((k) => k.berhalangan_pada)} hari={awalBesar(hariTanggal(utama))} />
          </section>
        )}
        {hari.length > 1 && (
          <section>
            <h2 className="mb-3.5 text-[23px]">Rute berikutnya</h2>
            <ul className={`${KARTU} divide-y divide-garis px-5`}>
              {hari.slice(1).map((t) => {
                const r = semua.filter((k) => k.tanggal === t);
                return <li key={t} className="py-4"><b className="block text-[17px]">{hariTanggal(t)}</b><span className="text-abu">{r.map((k) => k.gang.replace(/^Gang /, '')).join(', ')}</span></li>;
              })}
            </ul>
          </section>
        )}
      </aside>
    </div>
  );
}

import { CaretRight, Megaphone, Signpost } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { KARTU, lencana } from '@/komponen/dasar/gaya';
import { Bagian, KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { AturGang, TambahGang } from '@/komponen/rt/AturGang';
import { HapusPengumuman, TulisPengumuman } from '@/komponen/rt/Pengumuman';
import { rupiah } from '@/lib/angka';
import { asalSitus } from '@/lib/alamat';
import { bahanGang } from '@/lib/data/rt';
import { pengumumanAktif } from '@/lib/data/umum';
import { wajib } from '@/lib/sesi';
import { jamIndo, NAMA_HARI, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Gang' };

export default async function DaftarGang() {
  const p = await wajib('pengelola');
  const gang = await bahanGang(p, await asalSitus());
  const umum = await pengumumanAktif(p);
  const rumah = gang.reduce((a, g) => a + g.jumlah_rumah, 0);
  return (
    <div>
      <KepalaHalaman judul={gang.length ? `${gang.length} gang, ${rumah} rumah` : 'Gang'}><TambahGang /></KepalaHalaman>
      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        {gang.length ? (
          <ul className={`${KARTU} p-2 sm:p-3`}>
            {gang.map((g) => (
              <li key={g.id}>
                <AturGang g={g} className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 rounded-sedang px-4 py-4 text-left transition-colors hover:bg-latar">
                  <span className="min-w-0"><b className="block text-[19px] leading-tight">{g.nama}</b><span className="mt-0.5 block text-abu">{g.hari ? `${NAMA_HARI[g.hari]} ${jamIndo(g.jam!)}, ${g.pengepul}` : ''}</span></span>
                  <span className="flex items-center gap-3">{!g.hari && <span className={lencana('perhatian')}>Belum ada jadwal</span>}<CaretRight weight="bold" size={18} className="maju text-abu" /></span>
                  <span className="col-span-2 grid grid-cols-[1fr_auto] items-center gap-4"><span className="batang h-2" style={{ '--isi': g.warga / g.jumlah_rumah } as CSSProperties} /><span className="text-[15px] text-abu">{g.warga} dari {g.jumlah_rumah} rumah</span></span>
                </AturGang>
              </li>
            ))}
          </ul>
        ) : <Kosong ikon={<Signpost weight="fill" size={32} />} judul="Mulai dari satu gang">Tambah gang pertama, lalu pasang hari jemputnya. Kode gang untuk warga dibuat otomatis.</Kosong>}

        {gang.length > 0 && (
          <div className="grid gap-9">
            <Bagian judul="Pengumuman" aksi={<TulisPengumuman gang={gang.map(({ id, nama }) => ({ id, nama }))} />}>
              {umum.length ? (
                <ul className="grid gap-2.5">{umum.map((u) => <li key={u.id} className="flex items-start gap-3.5 rounded-sedang bg-kuning-muda p-4 text-kopi"><Megaphone weight="fill" size={22} className="mt-0.5 shrink-0" /><span className="min-w-0 flex-1">{u.isi}<span className="mt-1 block text-[15px] opacity-80">{u.gang ?? 'Semua gang'}, sampai {tanggalPendek(u.sampai)}</span></span><HapusPengumuman id={u.id} /></li>)}</ul>
              ) : <p className={`${KARTU} p-5 text-abu`}>Belum ada. Tulisanmu tampil di beranda warga sampai tanggal yang kamu pilih.</p>}
            </Bagian>
            <Bagian judul="Kas gang">
              <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>{gang.map((g) => <li key={g.id} className="flex items-center justify-between gap-4 py-3.5"><b>{g.nama}</b><b className="angka pt-1 text-[20px]">{rupiah(g.saldo)}</b></li>)}</ul>
            </Bagian>
          </div>
        )}
      </div>
    </div>
  );
}

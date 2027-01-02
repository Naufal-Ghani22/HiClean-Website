import { ChartBar, DownloadSimple } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { KARTU, tombol } from '@/komponen/dasar/gaya';
import { Bagian, KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { IkonBarang } from '@/komponen/dasar/IkonBarang';
import { GrafikMinggu } from '@/komponen/rt/GrafikMinggu';
import { SalinRingkasan } from '@/komponen/rt/SalinRingkasan';
import { bacaHadir, DeretHadir } from '@/komponen/Status';
import { angka, kg, rupiah } from '@/lib/angka';
import { riwayatRt } from '@/lib/data/rt';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Riwayat' };

export default async function Riwayat() {
  const p = await wajib('pengelola');
  const { minggu, kunjungan: semua, jenis } = await riwayatRt(p);
  const kunjungan = semua.filter((k) => bacaStatus(k, p.sekarang) !== 'hari_ini');
  if (!kunjungan.length) return <div className="max-w-[720px]"><KepalaHalaman judul="Riwayat" /><Kosong ikon={<ChartBar weight="fill" size={32} />} judul="Belum ada yang tercatat">Berat, uang, dan kedatangan tiap minggu muncul di sini setelah jemputan pertama.</Kosong></div>;
  const berat = minggu.reduce((a, m) => a + m.berat, 0);
  const uang = minggu.reduce((a, m) => a + m.rupiah, 0);
  const datang = kunjungan.filter((k) => bacaHadir(k) !== 'tidak').length;
  const gang = [...new Set(kunjungan.map((k) => k.gang))];
  const puncak = Math.max(...jenis.map((j) => j.berat), 1);
  const ringkas = [
    `*Hasil jemput barang bekas ${p.nama_wilayah}*`, `${minggu.length} minggu terakhir`, '',
    `Terangkut: *${angka(Math.round(berat))} kg*`, `Diterima warga: *${rupiah(uang)}*`, `Pengepul datang: *${datang} dari ${kunjungan.length} jadwal*`, '',
    'Paling banyak:', ...jenis.slice(0, 3).map((j) => `- ${j.nama} ${kg(Math.round(j.berat))}`),
  ].join('\n');
  return (
    <div>
      <KepalaHalaman judul={`${angka(Math.round(berat))} kg terangkut`} keterangan={`${rupiah(uang)} dibayar ke warga dalam ${minggu.length} minggu`}>
        <div className="flex flex-wrap gap-2.5"><SalinRingkasan teks={ringkas} /><a href="/rt/riwayat/unduh" className={tombol('lembut', 'sedang')}><DownloadSimple weight="fill" size={20} /> Unduh CSV</a></div>
      </KepalaHalaman>
      <section className={`${KARTU} p-5 sm:p-8`}><h2 className="text-[21px]">Berat per minggu</h2><GrafikMinggu minggu={minggu} /></section>
      <div className="mt-9 grid grid-cols-1 gap-9 xl:grid-cols-[1.4fr_1fr] xl:items-start">
        <Bagian judul={`Datang ${datang} dari ${kunjungan.length} jadwal`}>
          <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
            {gang.map((g) => {
              const r = kunjungan.filter((k) => k.gang === g).slice(-8);
              return (
                <li key={g} className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 py-4 sm:grid-cols-[150px_1fr_90px]">
                  <b>{g}</b>
                  <span className="max-sm:order-last max-sm:col-span-2"><DeretHadir riwayat={r} sekarang={p.sekarang} kecil /></span>
                  <span className="text-right whitespace-nowrap text-abu">{r.filter((k) => bacaHadir(k) !== 'tidak').length} dari {r.length}</span>
                </li>
              );
            })}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-abu">{[['bg-daun', 'Datang'], ['bg-kuning', 'Diganti pengepul lain'], ['bg-bata', 'Tidak datang']].map(([w, t]) => <li key={t} className="flex items-center gap-2"><span className={`size-3.5 rounded-[4px] ${w}`} />{t}</li>)}</ul>
        </Bagian>
        <Bagian judul="Jenis barang">
          <ul className={`${KARTU} grid gap-4.5 p-5 sm:p-7`}>
            {jenis.map((j) => (
              <li key={j.nama} className="grid grid-cols-[40px_1fr] items-center gap-x-4">
                <IkonBarang ikon={j.ikon} className="size-10" />
                <div><p className="mb-1.5 flex justify-between gap-3"><b>{j.nama}</b><span className="text-abu">{kg(j.berat)}</span></p><span className="batang h-2" style={{ '--isi': j.berat / puncak } as CSSProperties} /></div>
              </li>
            ))}
          </ul>
        </Bagian>
      </div>
    </div>
  );
}

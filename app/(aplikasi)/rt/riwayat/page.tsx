import { ChartBar, DownloadSimple } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IkonBarang } from '@/komponen/dasar/IkonBarang';
import { KARTU, tombol } from '@/komponen/dasar/gaya';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { GrafikMinggu } from '@/komponen/rt/GrafikMinggu';
import { PenyaluranOfftaker } from '@/komponen/rt/PenyaluranOfftaker';
import { SalinRaporWa } from '@/komponen/rt/SalinRaporWa';
import { TombolCetak } from '@/komponen/rt/TombolCetak';
import { bacaHadir, DeretHadir } from '@/komponen/Status';
import { angka, rupiah } from '@/lib/angka';
import { hitungDampakLingkungan, hitungEkonomiOfftake } from '@/lib/dampak';
import { riwayatRt } from '@/lib/data/rt';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Riwayat dan rekap' };

export default async function Riwayat() {
  const p = await wajib('pengelola');
  const { minggu, kunjungan: semua, jenis } = await riwayatRt(p);
  const kunjungan = semua.filter((k) => bacaStatus(k, p.sekarang) !== 'hari_ini');
  const berat = minggu.reduce((a, m) => a + m.berat, 0);
  const uang = minggu.reduce((a, m) => a + m.rupiah, 0);
  const dampak = hitungDampakLingkungan(berat);
  const offtake = hitungEkonomiOfftake(uang);
  const gang = [...new Set(kunjungan.map((k) => k.gang))];
  if (!kunjungan.length) return <div className="max-w-[760px]"><KepalaHalaman judul="Riwayat" /><Kosong ikon={<ChartBar weight="fill" size={32} />} judul="Belum ada yang tercatat">Berat, uang, dan kedatangan tiap minggu muncul di sini setelah jemputan pertama.</Kosong></div>;
  return (
    <div>
      <KepalaHalaman judul={`${angka(Math.round(berat))} kg terangkut`} keterangan={`${minggu.length} minggu terakhir | ${rupiah(uang)} dibayarkan ke warga`}>
        <div className="flex flex-wrap items-center gap-2">
          <SalinRaporWa
            namaWilayah={p.nama_wilayah}
            totalKg={berat}
            emisiKg={dampak.emisiKg}
            hematTpaRp={dampak.hematTpaRp}
            partisipasiPersen={100}
          />
          <TombolCetak />
          <a href="/rt/riwayat/unduh" className={tombol('lembut', 'sedang')}><DownloadSimple weight="fill" size={20} /> Unduh CSV</a>
        </div>
      </KepalaHalaman>
      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[16px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[12px] font-semibold text-abu">Emisi Karbon Dicegah</p>
          <p className="mt-2 text-[24px] font-bold text-hutan">{angka(dampak.emisiKg)} kg CO₂e</p>
          <p className="mt-1 text-[12px] text-abu">Setara serapan {angka(dampak.pohonSetara)} pohon</p>
        </div>
        <div className="rounded-[16px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[12px] font-semibold text-abu">Efisiensi Biaya TPA</p>
          <p className="mt-2 text-[24px] font-bold text-tinta">{rupiah(dampak.hematTpaRp)}</p>
          <p className="mt-1 text-[12px] text-abu">Penghematan beban angkut residu</p>
        </div>
        <div className="rounded-[16px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[12px] font-semibold text-abu">Proyeksi Pasokan Offtaker</p>
          <p className="mt-2 text-[24px] font-bold text-tinta">{rupiah(offtake.estimasiJualOfftakerRp)}</p>
          <p className="mt-1 text-[12px] text-abu">Estimasi nilai serapan pabrik mitra</p>
        </div>
        <div className="rounded-[16px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[12px] font-semibold text-abu">Kontribusi Ekosistem (5%)</p>
          <p className="mt-2 text-[24px] font-bold text-hutan">{rupiah(offtake.marginEkosistemRp)}</p>
          <p className="mt-1 text-[12px] text-abu">Menopang layanan gratis RT/RW</p>
        </div>
      </section>
      <section className={`${KARTU} p-5 sm:p-8`}>
        <h2 className="text-[23px]">Berat per minggu</h2>
        <GrafikMinggu minggu={minggu} />
      </section>
      <PenyaluranOfftaker
        jenis={jenis}
        estimasiNilaiRp={offtake.estimasiJualOfftakerRp}
        feeEkosistemRp={offtake.marginEkosistemRp}
      />
      <div className="mt-10 grid grid-cols-1 gap-10 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <section>
          <h2 className="mb-3.5 text-[23px]">Kedatangan tiap gang</h2>
          <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
            {gang.map((g) => {
              const r = kunjungan.filter((k) => k.gang === g).slice(-8);
              return (
                <li key={g} className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 py-4.5 sm:grid-cols-[170px_1fr_110px]">
                  <span><span className="plang text-[14px]">{g}</span></span>
                  <span className="max-sm:order-last max-sm:col-span-2"><DeretHadir riwayat={r} sekarang={p.sekarang} kecil /></span>
                  <span className="text-right font-bold whitespace-nowrap">{r.filter((k) => bacaHadir(k) !== 'tidak').length} dari {r.length}</span>
                </li>
              );
            })}
          </ul>
          <Link href="/rt/laporan" className="float-right mt-2 inline-flex min-h-11 items-center font-bold text-hutan hover:underline lg:hidden">Laporan nota</Link>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-abu">{[['bg-daun', 'Datang'], ['bg-kuning', 'Diganti pengepul lain'], ['bg-bata', 'Tidak datang']].map(([w, t]) => <li key={t} className="flex items-center gap-2"><i className={`size-3.5 rounded-[4px] ${w}`} />{t}</li>)}</ul>
        </section>
        <section>
          <h2 className="mb-3.5 text-[23px]">Yang paling banyak</h2>
          <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
            {jenis.map((j) => <li key={j.nama} className="flex items-center gap-3.5 py-3"><IkonBarang ikon={j.ikon} className="size-10" /><b className="flex-1">{j.nama}</b><span className="text-abu">{Math.round((j.berat / berat) * 100)}%</span><b className="angka min-w-[84px] pt-1 text-right text-[20px]">{angka(j.berat)} kg</b></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}

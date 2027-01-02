import { ArrowRight, ChatCircleText, Check, CheckCircle, Coins, ClockCountdown } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { ArenaRute } from '@/komponen/arena/ArenaRute';
import { KARTU, lencana, tombol } from '@/komponen/dasar/gaya';
import { Bagian, KepalaHalaman } from '@/komponen/dasar/Halaman';
import { Pengganti } from '@/komponen/rt/Pengganti';
import { KasMasuk } from '@/komponen/rt/Terima';
import { angka, rupiah } from '@/lib/angka';
import type { StatusTitik } from '@/lib/arena';
import { arenaHari } from '@/lib/data/arena';
import { hariRute, jadwalMinggu, tindakanRt, type KunjunganRt } from '@/lib/data/rt';
import { wajib } from '@/lib/sesi';
import { awalBesar, hariTanggal, namaPilihan, sebutHari, selisihHari, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Pantau' };

const STATUS: Record<StatusTitik, { teks: string; rupa: Parameters<typeof lencana>[0] }> = {
  menunggu: { teks: 'Terjadwal', rupa: 'netral' }, tiba: { teks: 'Sedang di gang', rupa: 'baik' }, selesai: { teks: 'Selesai', rupa: 'selesai' },
  berhalangan: { teks: 'Berhalangan', rupa: 'perhatian' }, tidak_datang: { teks: 'Tidak datang', rupa: 'gawat' },
};

/** Satu hari satu petugas menjadi satu keputusan, walaupun gangnya lebih dari satu. */
const kelompok = (k: KunjunganRt[]) => [...Map.groupBy(k, (x) => `${x.tanggal}|${x.pengepul_id}`).values()];

const Baris = ({ ikon, judul, ket, children }: { ikon: ReactNode; judul: string; ket: string; children: ReactNode }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
    <span className="grid size-11 shrink-0 place-items-center rounded-kecil bg-embun text-hutan">{ikon}</span>
    <span className="min-w-[136px] flex-1"><b className="block text-[17px] leading-tight">{judul}</b><span className="text-abu">{ket}</span></span>
    {children}
  </li>
);

export default async function Pantau({ searchParams }: { searchParams: Promise<{ hari?: string }> }) {
  const p = await wajib('pengelola');
  const { gang, petugas, laporan, adaHarga } = await jadwalMinggu(p);
  const berwarga = gang.some((g) => g.warga > 0);
  const LANGKAH = [
    { beres: gang.length > 0, teks: 'Tambah gang', ket: 'Nama dan jumlah rumahnya', ke: '/rt/gang' },
    { beres: petugas.length > 0, teks: 'Daftarkan pengepul', ket: 'Nama akun dan sandi awal', ke: '/rt/petugas' },
    { beres: gang.length > 0 && gang.every((g) => g.hari), teks: 'Pasang hari jemput', ket: 'Hari, jam, dan petugas tiap gang', ke: '/rt/gang' },
    { beres: adaHarga, teks: 'Isi harga per kg', ket: 'Terlihat oleh warga sebelum ditimbang', ke: '/rt/harga' },
    { beres: berwarga, teks: 'Bagikan kode gang', ket: 'Lewat grup WA atau poster', ke: '/rt/gang' },
  ];
  if (!berwarga) {
    const kini = LANGKAH.findIndex((l) => !l.beres);
    const jadi = LANGKAH.filter((l) => l.beres).length;
    return (
      <div className="max-w-[680px]">
        <KepalaHalaman judul={`Siapkan ${p.nama_wilayah}`} keterangan={`${jadi} dari ${LANGKAH.length} langkah selesai`} />
        <span className="batang mb-5 h-2.5" style={{ '--isi': jadi / LANGKAH.length } as CSSProperties} />
        <ol className={`${KARTU} p-2 sm:p-3`}>
          {LANGKAH.map((l, i) => (
            <li key={l.teks}>
              <Link href={l.ke} className={`group flex min-h-[78px] items-center gap-4 rounded-sedang px-4 py-3.5 transition-colors ${i === kini ? 'gradasi-hutan text-white' : 'hover:bg-latar'}`}>
                <span className={`angka grid size-10 shrink-0 place-items-center rounded-full pt-1 text-[18px] ${l.beres ? 'bg-daun text-tinta' : i === kini ? 'bg-kuning text-kopi' : 'bg-embun text-hutan'}`}>{l.beres ? <Check weight="bold" size={18} className="-mt-1" /> : i + 1}</span>
                <span className="flex-1"><b className="block text-[18px]">{l.teks}</b><span className={i === kini ? 'text-white/85' : 'text-abu'}>{l.ket}</span></span>
                <ArrowRight weight="bold" size={20} className="maju shrink-0" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const t = await tindakanRt(p);
  const hari = await hariRute(p);
  const diminta = (await searchParams).hari;
  const pilih = hari.find((h) => h === diminta) ?? hari.find((h) => h >= p.hariIni) ?? hari.at(-1) ?? p.hariIni;
  const arena = await arenaHari(p, pilih, () => undefined);
  const cadangan = petugas.filter((x) => x.aktif).map(({ id, nama }) => ({ id, nama }));
  const absen = kelompok(t.depan.filter((k) => k.berhalangan_pada));
  const diam = kelompok(t.depan.filter((k) => !k.berhalangan_pada && !k.konfirmasi_pada && selisihHari(p.hariIni, k.tanggal) <= 1));
  const tanpaJadwal = gang.filter((g) => !g.hari);
  const menunggu = absen.length + diam.length + (t.sedekah.length ? 1 : 0) + (laporan ? 1 : 0) + (tanpaJadwal.length ? 1 : 0);

  return (
    <div>
      <KepalaHalaman judul={menunggu ? `${menunggu} hal perlu kamu cek` : 'Semua berjalan sesuai jadwal'} keterangan={p.nama_wilayah} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        <div className="grid gap-5">
          {absen.map((k) => (
            <section key={k[0]!.id} className="gradasi-hutan rounded-besar p-6 text-white sm:p-7">
              <p className="font-semibold text-white/85">{hariTanggal(k[0]!.tanggal)}</p>
              <h2 className="mt-1.5 text-[27px]">{k[0]!.pengepul} berhalangan</h2>
              <p className="mt-1.5 mb-5 text-white/85">{k[0]!.alasan ? `${k[0]!.alasan}. ` : ''}{k.map((x) => x.gang).join(' dan ')} menunggu pengganti.</p>
              <Pengganti kunjungan={k.map(({ id, gang: g, tanggal }) => ({ id, gang: g, tanggal }))} idLama={k[0]!.pengepul_id} petugas={cadangan} />
            </section>
          ))}
          {menunggu > absen.length && (
            <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
              {laporan > 0 && <Baris ikon={<ChatCircleText weight="fill" size={22} />} judul={`${laporan} nota dilaporkan warga`} ket="Cocokkan dengan kedua pihak"><Link href="/rt/laporan" className={tombol('lembut', 'sedang')}>Periksa</Link></Baris>}
              {diam.map((k) => <Baris key={k[0]!.id} ikon={<ClockCountdown weight="fill" size={22} />} judul={`${k[0]!.pengepul} belum memastikan`} ket={`${awalBesar(sebutHari(k[0]!.tanggal, p.hariIni))}, ${k.length} gang`}><Pengganti rupa="lembut" kunjungan={k.map(({ id, gang: g, tanggal }) => ({ id, gang: g, tanggal }))} idLama={k[0]!.pengepul_id} petugas={cadangan} /></Baris>)}
              {t.sedekah.length > 0 && <Baris ikon={<Coins weight="fill" size={22} />} judul={`${rupiah(t.sedekah.reduce((a, c) => a + c.jumlah, 0))} untuk kas`} ket={`Dari ${t.sedekah.length} warga`}><KasMasuk daftar={t.sedekah.map(({ id, jumlah, warga, gang: g, no_rumah }) => ({ id, jumlah, warga, gang: g, no_rumah }))} /></Baris>}
              {tanpaJadwal.length > 0 && <Baris ikon={<CheckCircle weight="fill" size={22} />} judul={`${tanpaJadwal.length} gang belum punya jadwal`} ket={tanpaJadwal.map((g) => g.nama).join(', ')}><Link href="/rt/gang" className={tombol('lembut', 'sedang')}>Pasang</Link></Baris>}
            </ul>
          )}

          <dl className={`${KARTU} grid grid-cols-3 divide-x divide-garis py-5 text-center`}>
            {[[`${t.datang}/${t.kunjungan}`, 'kedatangan dalam 8 minggu'], [`${angka(Math.round(t.kgMinggu))} kg`, 'terangkut 7 hari ini'], [String(t.rumahMinggu), 'rumah menyerahkan']].map(([n, l]) => <div key={l} className="flex flex-col-reverse justify-end gap-1.5 px-2"><dt className="text-[14px] leading-tight text-abu">{l}</dt><dd className="angka text-[clamp(24px,6.6vw,32px)]">{n}</dd></div>)}
          </dl>

          {t.lewat.length > 0 && (
            <Bagian judul="Rumah yang dilewati">
              <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>{t.lewat.slice(0, 4).map((l) => <li key={l.id} className="py-3.5"><b className="block">{l.warga}, {l.gang} No. {l.no_rumah}</b><span className="text-abu">{l.alasan}, {tanggalPendek(l.tanggal)}</span></li>)}</ul>
            </Bagian>
          )}
        </div>

        <div className="grid gap-3 lg:sticky lg:top-[calc(var(--bilah)+32px)]">
          <nav aria-label="Pilih hari" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
            <ul className="flex gap-2">{hari.map((h) => <li key={h}><Link href={`/rt?hari=${h}`} scroll={false} aria-current={h === pilih ? 'page' : undefined} className={`inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-bold whitespace-nowrap transition-colors ${h === pilih ? 'bg-hutan text-white' : 'bg-white hover:bg-embun'}`}>{namaPilihan(h, p.hariIni)}</Link></li>)}</ul>
          </nav>
          <ArenaRute key={pilih} {...arena} kartu={false} tinggi="h-[300px] sm:h-[420px]" keterangan={`Denah rute ${hariTanggal(pilih)}: ${arena.rute.map((r) => `${r.nama} ke ${r.titik.map((x) => x.nama).join(', ')}`).join('; ')}.`} />
          {arena.rute.map((r) => (
            <section key={r.id} className={`${KARTU} px-5 py-2 sm:px-7`}>
              <h2 className="pt-3 text-[19px]">{r.nama}</h2>
              <ul className="divide-y divide-garis">{r.titik.map((x) => <li key={x.kunjungan} className="flex items-center gap-4 py-3"><b className="angka w-[52px] shrink-0 pt-1 text-[18px] text-abu">{x.jam}</b><span className="min-w-0 flex-1"><b className="block leading-tight">{x.nama}</b><span className="text-[15px] text-abu">{x.ringkas}</span></span><span className={lencana(STATUS[x.status].rupa)}>{STATUS[x.status].teks}</span></li>)}</ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

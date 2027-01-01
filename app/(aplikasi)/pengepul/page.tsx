import { ArrowRight, Check, Clock, Truck } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { TombolBerhalangan } from '@/komponen/pengepul/TombolBerhalangan';
import { TombolTiba } from '@/komponen/pengepul/TombolTiba';
import { rupiah } from '@/lib/angka';
import { ruteDepan, type PerhentianRute } from '@/lib/data/pengepul';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib, type Pengguna } from '@/lib/sesi';
import { awalBesar, hariKe, hariTanggal, jamIndo, NAMA_HARI } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Operasional Lapangan' };

const KARTU_KORPORAT = 'rounded-[16px] border border-[#e5e9f0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]';

function statusRute(k: PerhentianRute, p: Pengguna) {
  const s = bacaStatus(k, p.sekarang);
  if (s === 'selesai') return { teks: 'Selesai', kelas: 'bg-[#eef8f2] text-hutan', kode: s };
  if (s === 'tiba') return { teks: 'Sedang Menimbang', kelas: 'bg-[#e0f2fe] text-[#0369a1]', kode: s };
  if (k.berhalangan_pada) return { teks: 'Berhalangan', kelas: 'bg-[#fefce8] text-[#a16207]', kode: s };
  if (s === 'hari_ini') return { teks: 'Siap Dijemput', kelas: 'bg-[#f4f6fa] text-tinta', kode: s };
  return { teks: 'Terjadwal', kelas: 'bg-[#f4f6fa] text-abu', kode: s };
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
  const totalSudah = rute.reduce((a, k) => a + k.sudah, 0);
  const totalRupiah = rute.reduce((a, k) => a + k.rupiah, 0);
  const beres = hariIni && rute.length > 0 && rute.every((k) => k.selesai_pada);

  if (!utama) {
    return (
      <div className="grid gap-6">
        <KepalaHalaman judul="Operasional Lapangan" keterangan={p.nama_wilayah} />
        <Kosong ikon={<Truck weight="fill" size={28} />} judul="Belum ada rute aktif minggu ini">
          Jadwal penjemputan akan muncul otomatis setelah pengelola wilayah menetapkan hari dan wilayah tugas Anda.
        </Kosong>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Operasional Lapangan"
        keterangan={`${hariIni ? `${NAMA_HARI[hariKe(utama)]} (Hari Ini)` : hariTanggal(utama)} · ${rute.length} titik wilayah penjemputan`}
      >
        <Link
          href="/pengepul/rekap"
          className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-garis bg-white px-4 text-[13px] font-semibold text-tinta transition-colors hover:bg-[#f4f6fa]"
        >
          <span>Rekap Penjemputan</span>
          <ArrowRight weight="bold" size={15} />
        </Link>
      </KepalaHalaman>

      {/* 4 KPI Cards */}
      <section aria-label="Ringkasan metrik" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Titik Wilayah Rute</p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-tinta">{rute.length}</p>
          <p className="mt-1 text-[12px] text-abu">
            {rute.filter((k) => k.selesai_pada).length} wilayah selesai dikunjungi
          </p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Rumah Siap Jemput</p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-hutan">{rumah}</p>
          <p className="mt-1 text-[12px] text-abu">Estimasi {kantong} kantong terdata</p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Sudah Dilayani</p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-tinta">{totalSudah}</p>
          <p className="mt-1 text-[12px] text-abu">Rumah telah ditimbang & dicatat</p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>

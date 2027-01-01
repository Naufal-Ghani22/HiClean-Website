import { ArrowRight, ChatCircleText, Check, WarningCircle } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { AturGang, TambahGang, type BahanGang } from '@/komponen/rt/AturGang';
import { Pengganti } from '@/komponen/rt/Pengganti';
import { angka } from '@/lib/angka';
import { jadwalMinggu, pengingatGang, type KunjunganRt } from '@/lib/data/rt';
import { bacaStatus } from '@/lib/kunjungan';
import { teksPengingat } from '@/lib/pengingat';
import { wajib, type Pengguna } from '@/lib/sesi';
import { jamIndo, NAMA_HARI, tambahHari, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Ringkasan Operasional' };

const KARTU_KORPORAT = 'rounded-[16px] border border-[#e5e9f0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]';

function statusBadge(k: KunjunganRt, p: Pengguna): { teks: string; kelas: string } {
  const s = bacaStatus(k, p.sekarang);
  if (s === 'selesai') return { teks: `Selesai · ${angka(k.berat)} kg`, kelas: 'bg-[#eef8f2] text-hutan' };
  if (s === 'tiba') return { teks: 'Sedang di Lokasi', kelas: 'bg-[#e0f2fe] text-[#0369a1]' };
  if (s === 'tidak_datang') return { teks: 'Tidak Datang', kelas: 'bg-[#fef2f2] text-[#b91c1c]' };
  if (k.berhalangan_pada) return { teks: 'Perlu Pengganti', kelas: 'bg-[#fefce8] text-[#a16207]' };
  return { teks: k.rumah ? `${k.rumah} rumah siap` : 'Terjadwal', kelas: 'bg-[#f4f6fa] text-abu' };
}

export default async function Jadwal() {
  const p = await wajib('pengelola');
  const { senin, minggu, gang, petugas, laporan, adaHarga } = await jadwalMinggu(p);
  const h = await headers();
  const asal = h.get('host') ?? '';
  const bahan = new Map<string, BahanGang>();
  for (const g of gang) {
    const i = await pengingatGang(p, g.id);
    bahan.set(g.id, {
      ...g,
      petugas: petugas.filter((x) => x.aktif).map(({ id, nama }) => ({ id, nama })),
      pengingat: i?.depan ? teksPengingat({ gang: g.nama, ...i.depan, harga: i.harga, alamat: asal, kode: g.kode }) : null,
    });
  }

  const perlu = minggu.filter((k) => k.berhalangan_pada && !k.tiba_pada && k.tanggal >= p.hariIni);
  const tandai = minggu.filter((k) => k.tanggal >= p.hariIni).reduce((a, k) => a + k.rumah, 0);
  const totalWarga = gang.reduce((a, g) => a + g.warga, 0);
  const totalKapasitas = gang.reduce((a, g) => a + g.jumlah_rumah, 0);
  const persenPartisipasi = totalKapasitas > 0 ? Math.round((totalWarga / totalKapasitas) * 100) : 0;
  const totalBeratMinggu = minggu.reduce((a, k) => a + k.berat, 0);
  const selesaiMinggu = minggu.filter((k) => bacaStatus(k, p.sekarang) === 'selesai').length;

  const langkah = [
    { sudah: gang.length > 0, teks: 'Tambah wilayah pertama' },
    { sudah: petugas.length > 0, teks: 'Daftarkan mitra pengumpul', ke: '/rt/warga' },
    { sudah: gang.some((g) => g.hari), teks: 'Atur jadwal jemput rutin' },
    { sudah: adaHarga, teks: 'Tetapkan tarif material', ke: '/rt/harga' },
    { sudah: gang.some((g) => g.warga > 0), teks: 'Bagikan kode akses warga' },
  ];
  const baru = langkah.some((l) => !l.sudah);

  const hariUrut = Array.from({ length: 7 }, (_, i) => {
    const tanggal = tambahHari(senin, i);
    return {
      tanggal,
      namaHari: NAMA_HARI[i + 1],
      kunjungan: minggu.filter((k) => k.tanggal === tanggal),
    };
  }).filter((d) => d.kunjungan.length > 0 || d.tanggal === p.hariIni);

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Ringkasan Operasional"
        keterangan={`${p.nama_wilayah} · Pemantauan jadwal penjemputan, partisipasi warga, dan kesiapan rute mingguan.`}
      >
        <TambahGang />
      </KepalaHalaman>

      {/* 4 KPI Cards */}
      <section aria-label="Ringkasan metrik" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Wilayah Terdaftar</p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-tinta">{gang.length}</p>
          <p className="mt-1 text-[12px] text-abu">{gang.filter((g) => g.hari).length} wilayah berjadwal rutin</p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Partisipasi Rumah</p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-tinta">{totalWarga}</p>
          <p className="mt-1 text-[12px] text-abu">
            Dari {totalKapasitas} unit ({persenPartisipasi}% aktif)
          </p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Antrean Penjemputan</p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-hutan">{tandai} rumah</p>
          <p className="mt-1 text-[12px] text-abu">Menunggu penjemputan minggu ini</p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Volume Terkelola</p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-tinta">{angka(totalBeratMinggu)} kg</p>
          <p className="mt-1 text-[12px] text-abu">
            {selesaiMinggu} dari {minggu.length} kunjungan selesai
          </p>
        </div>

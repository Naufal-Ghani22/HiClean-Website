import { ArrowRight, CalendarCheck, Receipt } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IkonBarang } from '@/komponen/dasar/IkonBarang';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { Denah, type RumahDenah } from '@/komponen/Denah';
import { DeretHadir, bacaHadir } from '@/komponen/Status';
import { TandaiBarang } from '@/komponen/warga/TandaiBarang';
import { angka, rupiah } from '@/lib/angka';
import type { Kunjungan } from '@/lib/data/umum';
import { berandaWarga } from '@/lib/data/warga';
import { bacaStatus, masihBisaMenandai, type StatusKunjungan } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { awalBesar, bagianHari, hariKe, hariTanggal, jamIndo, NAMA_HARI, sebutHari, selisihHari, tambahHari, tanggalIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Ringkasan Rumah Tangga' };

const KARTU_KORPORAT = 'rounded-[16px] border border-[#e5e9f0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]';

function JudulKunjungan({ k, s, hariIni }: { k: Kunjungan; s: StatusKunjungan; hariIni: string }) {
  if (s === 'tiba') return <>{k.pengepul} sedang bertugas di {k.gang}</>;
  if (s === 'selesai') return <>Penjemputan oleh {k.pengepul} selesai</>;
  const sebut = sebutHari(k.tanggal, hariIni);
  return (
    <>
      {awalBesar(sebut)}
      {sebut !== 'hari ini' && ` ${bagianHari(k.jam)}`}, penjemputan oleh {k.pengepul}
    </>
  );
}

export default async function BerandaWarga() {
  const p = await wajib('warga');
  const { depan, riwayat, harga, tanda, menandai, jumlahRumah, nota, notaHariIni } = await berandaWarga(p);
  const status = depan ? bacaStatus(depan, p.sekarang) : null;
  const bisa = depan ? masihBisaMenandai(depan.tanggal, p.sekarang) : false;
  const datang = riwayat.filter((k) => bacaHadir(k) !== 'tidak').length;
  const tingkatHadir = riwayat.length > 0 ? Math.round((datang / riwayat.length) * 100) : 100;
  const saya: RumahDenah = {
    no: p.no_rumah!,
    saya: true,
    status: notaHariIni ? 'selesai' : tanda?.kantong ? 'menandai' : 'terdaftar',
    kantong: tanda?.kantong,
  };
  const malamBatas =
    depan && selisihHari(p.hariIni, depan.tanggal) === 1
      ? 'malam ini'
      : depan
        ? NAMA_HARI[hariKe(tambahHari(depan.tanggal, -1))]
        : '';

  const nilaiTerakhir = notaHariIni ? notaHariIni.total : nota[0]?.total ?? 0;

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Ringkasan Rumah Tangga"
        keterangan={`${p.nama_gang ?? p.nama_wilayah} · Rumah No. ${p.no_rumah} · Pantau jadwal penjemputan, harga material, dan nota tunai.`}
      >
        <Link
          href="/warga/nota"
          className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-garis bg-white px-4 text-[13px] font-semibold text-tinta transition-colors hover:bg-[#f4f6fa]"
        >
          <Receipt size={16} />
          <span>Arsip Nota</span>
        </Link>
      </KepalaHalaman>

      {/* 4 KPI Cards */}
      <section aria-label="Ringkasan metrik" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Jadwal Berikutnya</p>
          <p className="mt-2 text-[24px] font-bold tracking-tight text-tinta">
            {depan ? awalBesar(sebutHari(depan.tanggal, p.hariIni)) : 'Belum Diatur'}
          </p>
          <p className="mt-1 text-[12px] text-abu">
            {depan ? `${hariTanggal(depan.tanggal)} · ${jamIndo(depan.jam)}` : 'Menunggu pengelola wilayah'}
          </p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Ketepatan Petugas</p>
          <p className="mt-2 text-[24px] font-bold tracking-tight text-hutan">{tingkatHadir}%</p>
          <p className="mt-1 text-[12px] text-abu">
            {riwayat.length ? `${datang} dari ${riwayat.length} kunjungan hadir` : 'Belum ada riwayat kunjungan'}
          </p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Total Transaksi</p>
          <p className="mt-2 text-[24px] font-bold tracking-tight text-tinta">{nota.length} nota</p>
          <p className="mt-1 text-[12px] text-abu">
            {nota[0] ? `Terakhir ${tanggalIndo(nota[0].tanggal)}` : 'Belum ada penimbangan'}
          </p>
        </div>

        <div className={`${KARTU_KORPORAT} p-5`}>
          <p className="text-[12px] font-semibold text-abu">Nilai Nota Terakhir</p>
          <p className="mt-2 text-[24px] font-bold tracking-tight text-tinta">{rupiah(nilaiTerakhir)}</p>
          <p className="mt-1 text-[12px] text-abu">
            {notaHariIni
              ? 'Dibayar tunai hari ini'
              : nota[0]
                ? `${angka(nota[0].berat)} kg terangkut`
                : 'Belum ada transaksi'}
          </p>
        </div>
      </section>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start">
        {/* Left: Pickup Status & Action */}
        <section aria-label="Status penjemputan" className={`${KARTU_KORPORAT} p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-garis pb-4">
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-[#eef8f2] px-3 py-1 text-[12px] font-semibold text-hutan">
                {p.nama_gang}
              </span>
              <span className="text-[13px] font-medium text-abu">Rumah No. {p.no_rumah}</span>
            </div>
            {status && (
              <span
                className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                  status === 'tiba'
                    ? 'bg-[#e0f2fe] text-[#0369a1]'
                    : status === 'selesai'
                      ? 'bg-[#eef8f2] text-hutan'
                      : 'bg-[#f4f6fa] text-tinta'
                }`}
              >
                {status === 'tiba' ? 'Petugas di Lokasi' : status === 'selesai' ? 'Selesai' : 'Terjadwal'}
              </span>
            )}
          </div>

          {depan && status ? (
            <div className="mt-5">
              <h2 className="font-sans text-[22px] font-semibold tracking-tight text-tinta">
                <JudulKunjungan k={depan} s={status} hariIni={p.hariIni} />
              </h2>
              <p className="mt-1.5 text-[14px] text-abu">
                {status === 'tiba'
                  ? `Petugas tiba pukul ${jamIndo(depan.tiba_pada!)}`
                  : status === 'selesai'
                    ? `Penjemputan selesai pukul ${jamIndo(depan.tiba_pada!)}`
                    : `${hariTanggal(depan.tanggal)} · Pukul ${jamIndo(depan.jam)}`}
              </p>

              {depan.berhalangan_pada && !depan.tiba_pada && (
                <p className="mt-4 rounded-[12px] border border-[#fde68a] bg-[#fefce8] px-4 py-3 text-[13px] font-medium text-[#a16207]">
                  {depan.pengepul} berhalangan hadir. Pengelola wilayah sedang menyiapkan petugas pengganti.
                </p>
              )}
              {depan.diganti && (
                <p className="mt-4 rounded-[12px] border border-[#bbf7d0] bg-[#eef8f2] px-4 py-3 text-[13px] font-medium text-hutan">
                  {depan.pengepul} menggantikan {depan.pengepul_tetap} pada jadwal minggu ini.
                </p>
              )}

              <div className="mt-5 rounded-[14px] border border-garis bg-[#fafcfd] p-4">
                <Denah
                  jumlah={jumlahRumah}
                  rumah={[saya]}
                  status={status}
                  latar="terang"
                  keterangan={`Denah ${p.nama_gang}, rumah nomor ${p.no_rumah}`}
                />
                <p className="mt-2.5 text-[12px] text-abu">
                  {menandai
                    ? `${menandai} rumah di wilayah ini sudah menandai barang siap jemput.`
                    : 'Belum ada rumah yang menandai barang, namun petugas tetap melintas sesuai jadwal.'}
                </p>
              </div>

              <div className="mt-5">
                {notaHariIni ? (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-[#bbf7d0] bg-[#eef8f2] p-5">
                    <div>
                      <p className="text-[12px] font-semibold text-hutan">Pembayaran Tunai Hari Ini</p>
                      <p className="mt-1 text-[28px] font-bold tracking-tight text-tinta">{rupiah(notaHariIni.total)}</p>
                    </div>
                    <Link
                      href={`/warga/nota/${notaHariIni.id}`}
                      className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-hutan px-4 text-[13px] font-semibold text-white transition-colors hover:bg-rimba"
                    >
                      <span>Buka Rincian Nota</span>
                      <ArrowRight weight="bold" size={15} />
                    </Link>
                  </div>
                ) : status === 'selesai' ? (
                  <p className="rounded-[12px] border border-garis bg-[#fafcfd] px-4 py-3 text-[13px] text-abu">
                    Tidak ada transaksi dari rumah Anda hari ini. Jadwal berikutnya pada {hariTanggal(tambahHari(depan.tanggal, 7))}.
                  </p>
                ) : (
                  <TandaiBarang
                    kunjungan={depan.id}
                    tanda={tanda}

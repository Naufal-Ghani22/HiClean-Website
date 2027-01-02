import { ArrowRight, CalendarCheck, CheckCircle } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { bacaHadir } from '@/komponen/Status';
import { BannerWargaCarousel } from '@/komponen/warga/BannerWargaCarousel';
import { DompetPoin } from '@/komponen/warga/DompetPoin';
import { KatalogMaterial } from '@/komponen/warga/KatalogMaterial';
import { IkonTileWarga } from '@/komponen/warga/OrnamenWarga';
import { PelacakJemputan } from '@/komponen/warga/PelacakJemputan';
import { PetaWilayahSidoarjo } from '@/komponen/warga/PetaWilayahSidoarjo';
import { TandaiBarang } from '@/komponen/warga/TandaiBarang';
import { TekanBicara } from '@/komponen/warga/TekanBicara';
import { angka, rupiah } from '@/lib/angka';
import { hitungDampakLingkungan } from '@/lib/dampak';
import type { Kunjungan } from '@/lib/data/umum';
import { berandaWarga } from '@/lib/data/warga';
import { bacaStatus, masihBisaMenandai, type StatusKunjungan } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { awalBesar, bagianHari, hariKe, hariTanggal, jamIndo, NAMA_HARI, sebutHari, selisihHari, tambahHari, tanggalIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Ringkasan Rumah Tangga' };

const KARTU_KORPORAT = 'rounded-[16px] border border-[#e5e9f0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]';
const TARGET_BULANAN_RP = 50000;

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
  const malamBatas =
    depan && selisihHari(p.hariIni, depan.tanggal) === 1
      ? 'malam ini'
      : depan
        ? NAMA_HARI[hariKe(tambahHari(depan.tanggal, -1))]
        : '';

  const totalKgWarga = nota.reduce((a, n) => a + (n.berat || 0), 0);
  const totalNilaiWarga = nota.reduce((a, n) => a + n.total, 0);
  const dampak = hitungDampakLingkungan(totalKgWarga);
  const persenTarget = Math.min(100, Math.round((totalNilaiWarga / TARGET_BULANAN_RP) * 100));
  const sisaAntrean = Math.max(0, Math.min(menandai, Math.max(1, Math.round((p.no_rumah ?? 4) / 3))));
  const teksGiliran =
    status === 'selesai'
      ? 'Selesai hari ini'
      : status === 'tiba'
        ? sisaAntrean <= 1
          ? 'Sebentar lagi tiba'
          : `${sisaAntrean} rumah lagi`
        : menandai > 0
          ? `${sisaAntrean} rumah sebelum Anda`
          : 'Belum ada antrean';

  const AKSI_WARGA = [
    { ke: '/warga/layanan', label: 'Layanan', ket: 'Titip & sedekah', jenis: 'layanan' as const },
    { ke: '/warga/nota', label: 'Arsip Nota', ket: 'Bukti timbangan', jenis: 'nota' as const },
    { ke: '/warga/riwayat', label: 'Kehadiran', ket: 'Rekam petugas', jenis: 'riwayat' as const },
    { ke: '/warga/akun', label: 'Akun Saya', ket: 'Profil & mode', jenis: 'akun' as const },
  ];

  const slides = [
    {
      tag: 'Jadwal Terdekat',
      judul: depan ? `Jemputan ${awalBesar(sebutHari(depan.tanggal, p.hariIni))}` : 'Jadwal Wilayah Aktif',
      subjudul: depan
        ? `${hariTanggal(depan.tanggal)} · Pukul ${jamIndo(depan.jam)} · Petugas ${depan.pengepul}`
        : 'Menunggu pengelola wilayah menetapkan jadwal rutin',
      angkaUtama: `${tingkatHadir}%`,
      labelUtama: 'Ketepatan Petugas',
      angkaKedua: `${datang}/${riwayat.length || 0}`,
      labelKedua: 'Kunjungan Hadir',
    },
    {
      tag: 'Dampak Lingkungan Anda',
      judul: `${angka(dampak.totalKg)} kg material berhasil dipilah`,
      subjudul: `Membantu mengurangi timbulan sampah rumah tangga ke TPA bersama warga ${p.nama_gang ?? p.nama_wilayah}.`,
      angkaUtama: `${angka(dampak.emisiKg)} kg`,
      labelUtama: 'Emisi CO₂e Dicegah',
      angkaKedua: `${angka(dampak.pohonSetara)}`,
      labelKedua: 'Setara Pohon',
    },
    {
      tag: 'Program Komunitas',
      judul: 'Sedekah Gang & Kebutuhan Kardus UMKM',
      subjudul: 'Salurkan hasil timbangan untuk lampu jalan gang atau jual kardus utuh langsung ke UMKM sekitar.',
      angkaUtama: rupiah(totalNilaiWarga),
      labelUtama: 'Akumulasi Anda',
      angkaKedua: `${Math.max(60, Math.round(dampak.totalKg * 15))}`,
      labelKedua: 'EcoPoints',
    },
  ];

  return (
    <div className="grid gap-6">
      {/* Interactive 3-Slide Carousel + 4 Floating Icon Tiles + 1-Line Saldo Strip */}
      <section aria-label="Ringkasan utama warga" className="grid gap-4">
        <BannerWargaCarousel
          namaGang={p.nama_gang ?? p.nama_wilayah}
          noRumah={p.no_rumah ?? 1}
          slides={slides}
          harga={harga.map((h) => ({ id: h.id, nama: h.nama, per_kg: h.per_kg }))}
        />

        {/* 4 Action Cards (Centered on mobile, Horizontal on desktop) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {AKSI_WARGA.map(({ ke, label, ket, jenis }) => (
            <Link
              key={ke}
              href={ke}
              className="group flex items-center gap-3 rounded-[16px] border border-[#e5e9f0] bg-white px-4 py-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#168f4d]/35 hover:shadow-[0_8px_20px_-8px_rgba(22,143,77,0.18)]"
            >
              <IkonTileWarga jenis={jenis} />
              <div className="min-w-0">
                <span className="block truncate text-[13px] font-bold text-tinta">{label}</span>
                <span className="block truncate text-[11px] text-abu">{ket}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* 1-Line Saldo Strip */}
        <Link
          href="/warga/nota"
          className="flex items-center justify-between gap-3 rounded-full border border-[#e2e8f0] bg-white px-5 py-3 shadow-2xs transition-colors hover:bg-[#fafcfd]"
        >
          <span className="flex items-center gap-2.5 text-[13px] font-semibold text-tinta">
            <CheckCircle weight="fill" size={20} className="text-[#168f4d]" />
            <span>Akumulasi Saldo ECOVA</span>
            <span className="hidden text-[12px] font-normal text-abu sm:inline">
              · Target iuran {persenTarget}% ({angka(dampak.totalKg)} kg terpilah)
            </span>
          </span>
          <span className="flex items-center gap-1.5 text-[15px] font-bold text-[#168f4d]">
            <span>{rupiah(totalNilaiWarga)}</span>
            <ArrowRight weight="bold" size={14} />
          </span>
        </Link>
      </section>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_1fr] lg:items-stretch">
        <section aria-label="Status penjemputan" className={`${KARTU_KORPORAT} flex h-full flex-col justify-between p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-garis pb-3.5">
            <div>
              <p className="text-[12px] font-semibold text-abu">Status Penjemputan Aktif</p>
              <h2 className="mt-0.5 font-sans text-[20px] font-semibold tracking-tight text-tinta">
                {depan && status ? <JudulKunjungan k={depan} s={status} hariIni={p.hariIni} /> : 'Jadwal belum ditetapkan'}
              </h2>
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
            <div className="mt-3.5">
              <p className="text-[14px] text-abu">
                {status === 'tiba'
                  ? `Petugas tiba pukul ${jamIndo(depan.tiba_pada!)}`
                  : status === 'selesai'
                    ? `Penjemputan selesai pukul ${jamIndo(depan.tiba_pada!)}`
                    : `${hariTanggal(depan.tanggal)} · Pukul ${jamIndo(depan.jam)}`}
              </p>

              {depan.berhalangan_pada && !depan.tiba_pada && (
                <p className="mt-3 rounded-[12px] border border-[#fde68a] bg-[#fefce8] px-4 py-2.5 text-[13px] font-medium text-[#a16207]">
                  {depan.pengepul} berhalangan hadir. Pengelola wilayah sedang menyiapkan petugas pengganti.
                </p>
              )}
              {depan.diganti && (
                <p className="mt-3 rounded-[12px] border border-[#bbf7d0] bg-[#eef8f2] px-4 py-2.5 text-[13px] font-medium text-hutan">
                  {depan.pengepul} menggantikan {depan.pengepul_tetap} pada jadwal minggu ini.
                </p>
              )}

              <div id="pelacak-jemputan" className="mt-3.5 scroll-mt-20">
                <PelacakJemputan
                  status={status}
                  namaPetugas={depan.pengepul}
                  jamJemput={jamIndo(depan.jam)}
                  teksGiliran={teksGiliran}
                />
              </div>

              <div className="mt-3.5">
                <PetaWilayahSidoarjo
                  namaGang={p.nama_gang ?? 'Gang Melati'}
                  noRumah={p.no_rumah ?? 1}
                  menandai={menandai}
                  status={status}
                />
              </div>

              <div id="tandai-barang" className="mt-4 scroll-mt-20">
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
                  <>
                    <TandaiBarang
                      kunjungan={depan.id}
                      tanda={tanda}
                      harga={harga}
                      bisa={bisa}
                      batas={`${malamBatas} pukul 20.00`}
                      pengepul={depan.pengepul}
                      sebutHari={awalBesar(sebutHari(depan.tanggal, p.hariIni))}
                    />
                    <TekanBicara kunjunganId={depan.id} bisa={bisa} />
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center">
              <CalendarCheck size={32} className="mx-auto text-abu" />
              <p className="mx-auto mt-2 max-w-[42ch] text-[13px] text-abu">
                Pengelola wilayah sedang menyiapkan jadwal rutin. Begitu aktif, informasi penjemputan akan muncul di sini.
              </p>
            </div>
          )}
        </section>

        <div className="flex h-full flex-col gap-5">
          <DompetPoin totalKg={dampak.totalKg} />

          <section className={`${KARTU_KORPORAT} p-5`}>
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="font-sans text-[15px] font-bold text-tinta">Rekam Kehadiran Petugas</h2>
              <Link href="/warga/riwayat" className="text-[12px] font-semibold text-[#168f4d] hover:underline">
                Detail
              </Link>
            </div>
            {riwayat.length ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
                {riwayat.slice(-4).reverse().map((k) => {
                  const h = bacaHadir(k);
                  const label = h === 'tidak' ? 'Tidak datang' : h === 'diganti' ? 'Diganti' : 'Datang';
                  const pill =
                    h === 'tidak'
                      ? 'bg-[#fef2f2] text-[#b91c1c]'
                      : h === 'diganti'
                        ? 'bg-[#fefce8] text-[#a16207]'
                        : 'bg-[#eef8f2] text-[#168f4d]';
                  return (
                    <div key={k.id} className="rounded-[12px] border border-garis bg-[#fafcfd] px-3.5 py-2.5">
                      <p className="text-[12px] font-semibold text-tinta">{tanggalIndo(k.tanggal)}</p>
                      <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${pill}`}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[13px] text-abu">Riwayat kehadiran tercatat otomatis sejak kunjungan pertama.</p>
            )}
          </section>

          {nota.length > 0 && (
            <Link
              href={`/warga/nota/${nota[0]!.id}`}
              className={`${KARTU_KORPORAT} block p-5 transition-colors hover:border-[#168f4d]/35 hover:bg-[#fafcfd]`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-bold text-[#168f4d]">
                  Nota Terakhir · Lunas Tunai
                </span>
                <ArrowRight weight="bold" size={16} className="text-[#168f4d]" />
              </div>
              <p className="mt-2.5 text-[24px] font-bold tracking-tight text-tinta">{rupiah(nota[0]!.total)}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-garis pt-2.5 text-[12px] text-abu">
                <span>{tanggalIndo(nota[0]!.tanggal)}</span>
                <span className="font-semibold text-tinta">{angka(nota[0]!.berat)} kg · {nota[0]!.jenis}</span>
              </div>
            </Link>
          )}

          <section className="flex flex-1 flex-col justify-between rounded-[20px] bg-gradient-to-br from-[#0f172a] to-[#134e3a] p-5 text-white shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#86efac]">Sorotan Komunitas RT</p>
            <h3 className="mt-1.5 font-sans text-[16px] font-bold text-white">
              Layanan Warga & Sedekah Gang
            </h3>
            <p className="mt-1 text-[12px] leading-relaxed text-white/80">
              Sedang keluar rumah? Titipkan kantong ke tetangga atau ikut program Kardus UMKM langsung dari menu Layanan.
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <Link
                href="/warga/layanan"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#168f4d] px-4 py-1.5 text-[12px] font-bold text-white transition hover:bg-[#19a358]"
              >
                <span>Buka Layanan</span>
                <ArrowRight weight="bold" size={13} />
              </Link>
              <Link
                href="/warga/nota"
                className="inline-flex items-center rounded-full bg-white/12 px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-white/20"
              >
                Semua Nota
              </Link>
            </div>
          </section>
        </div>
      </div>

      <KatalogMaterial harga={harga} />
    </div>
  );
}

import {
  ArrowRight,
  ChartPieSlice,
  ChatCircleText,
  Check,
  DownloadSimple,
  Tag,
  UsersThree,
  WarningCircle,
} from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { CincinTarget, DonutAnalitik, GrafikBatangMini } from '@/komponen/dasar/GrafikDasbor';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { AturGang, TambahGang, type BahanGang } from '@/komponen/rt/AturGang';
import { Pengganti } from '@/komponen/rt/Pengganti';
import { PeringkatWilayah } from '@/komponen/rt/PeringkatWilayah';
import { SalinRaporWa } from '@/komponen/rt/SalinRaporWa';
import { angka, rupiah } from '@/lib/angka';
import { hitungDampakLingkungan, hitungEkonomiOfftake } from '@/lib/dampak';
import { jadwalMinggu, pengingatGang, riwayatRt, type KunjunganRt } from '@/lib/data/rt';
import { bacaStatus } from '@/lib/kunjungan';
import { teksPengingat } from '@/lib/pengingat';
import { wajib, type Pengguna } from '@/lib/sesi';
import { jamIndo, NAMA_HARI, tambahHari, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Ringkasan Operasional' };

const KARTU_KORPORAT = 'rounded-[16px] border border-[#e5e9f0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]';
const WARNA_DONUT = ['#0f5c42', '#1f8a5b', '#4fd483', '#f59e0b', '#64748b'];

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
  const [{ senin, minggu, gang, petugas, laporan, adaHarga }, riwayat] = await Promise.all([
    jadwalMinggu(p),
    riwayatRt(p),
  ]);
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
  const totalBeratHistori = riwayat.minggu.reduce((a, m) => a + m.berat, 0);
  const totalUangHistori = riwayat.minggu.reduce((a, m) => a + m.rupiah, 0);
  const dampak = hitungDampakLingkungan(totalBeratHistori || totalBeratMinggu);
  const offtake = hitungEkonomiOfftake(totalUangHistori);

  const dataDonut = riwayat.jenis.slice(0, 5).map((j, i) => ({
    label: j.nama,
    nilai: Math.round(j.berat * 10) / 10,
    warna: WARNA_DONUT[i % WARNA_DONUT.length]!,
  }));

  const dataBatang = riwayat.minggu.slice(-6).map((m) => ({
    label: tanggalPendek(m.senin),
    nilai: m.berat,
  }));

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

  const AKSI_CEPAT = [
    { ke: '/rt/warga', label: 'Warga & Mitra', ket: 'Kelola akun', Ikon: UsersThree, warna: 'bg-[#eef8f2] text-hutan' },
    { ke: '/rt/harga', label: 'Tarif Material', ket: 'Pantau harga', Ikon: Tag, warna: 'bg-[#eff6ff] text-[#1d4ed8]' },
    { ke: '/rt/laporan', label: 'Pengaduan', ket: `${laporan} terbuka`, Ikon: ChatCircleText, warna: 'bg-[#fefce8] text-[#a16207]' },
    { ke: '/rt/riwayat/unduh', label: 'Unduh Laporan', ket: 'Tabel dampak', Ikon: DownloadSimple, warna: 'bg-[#f4f6fa] text-tinta', unduh: true },
  ];

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Ringkasan Operasional"
        keterangan={`${p.nama_wilayah} · Kendali jadwal, analitik pasokan material, dan kepatuhan layanan.`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <SalinRaporWa
            namaWilayah={p.nama_wilayah}
            totalKg={totalBeratHistori || totalBeratMinggu}
            emisiKg={dampak.emisiKg}
            hematTpaRp={dampak.hematTpaRp}
            partisipasiPersen={persenPartisipasi}
          />
          <TambahGang />
        </div>
      </KepalaHalaman>

      {/* ShopMate-style Emerald Hero Card + Quick Actions */}
      <section aria-label="Status operasional dan aksi cepat" className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#0f5c42] to-[#1f7a58] p-6 text-white shadow-[0_14px_34px_-14px_rgba(15,92,66,0.45)]">
          <img
            src="/gambar/pusat-kendali.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-1/2 object-cover opacity-25 [mask-image:linear-gradient(to_left,black_25%,transparent)]"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase">
              Operasional Minggu Ini
            </span>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-medium">{gang.length} wilayah aktif</span>
          </div>

          <div className="relative mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-[12px] text-white/75">Antrean Siap Jemput</p>
              <p className="mt-1 text-[28px] font-bold tracking-tight">{tandai} <span className="text-[14px] font-normal text-white/80">rumah</span></p>
            </div>
            <div>
              <p className="text-[12px] text-white/75">Emisi Dicegah</p>
              <p className="mt-1 text-[28px] font-bold tracking-tight">{angka(dampak.emisiKg)} <span className="text-[14px] font-normal text-white/80">kg</span></p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-[12px] text-white/75">Efisiensi TPA</p>
              <p className="mt-1 text-[24px] font-bold tracking-tight text-pucuk">{rupiah(dampak.hematTpaRp)}</p>
            </div>
          </div>

          <div className="relative mt-5 border-t border-white/15 pt-4">
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <span className="text-white/85">Kunjungan minggu ini selesai</span>
              <span className="font-bold">
                {selesaiMinggu} dari {minggu.length} jadwal
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-pucuk transition-all"
                style={{ width: `${minggu.length ? Math.round((selesaiMinggu / minggu.length) * 100) : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Actions Grid (Mobile 4-col Gojek style, Desktop 2x2) */}
        <div className={`${KARTU_KORPORAT} p-4 sm:p-5`}>
          <p className="mb-3 text-[12px] font-semibold text-abu uppercase">Aksi Cepat Pengelola</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-2 sm:gap-3">
            {AKSI_CEPAT.map(({ ke, label, ket, Ikon, warna, unduh }) => {
              const isi = (
                <>
                  <span className={`grid size-10 shrink-0 place-items-center rounded-[12px] ${warna}`}>
                    <Ikon weight="fill" size={20} />
                  </span>
                  <span className="min-w-0 text-center sm:text-left">
                    <b className="block truncate text-[12px] font-semibold text-tinta sm:text-[13px]">{label}</b>
                    <span className="hidden truncate text-[11px] text-abu sm:block">{ket}</span>
                  </span>
                </>
              );
              const kelas =
                'flex flex-col items-center gap-1.5 rounded-[12px] border border-transparent p-2 transition-colors hover:border-garis hover:bg-[#fafcfd] sm:flex-row sm:gap-3 sm:border-garis sm:p-3';
              return unduh ? (
                <a key={ke} href={ke} className={kelas}>
                  {isi}
                </a>
              ) : (
                <Link key={ke} href={ke} className={kelas}>
                  {isi}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3-Card Corporate Analytics Row (Donut, Target Ring, Offtaker Economics) */}
      <section aria-label="Analitik eksekutif" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className={`${KARTU_KORPORAT} p-5`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-sans text-[15px] font-semibold text-tinta">Komposisi Material</h2>
            <ChartPieSlice size={18} className="text-hutan" />
          </div>
          {dataDonut.length > 0 ? (
            <DonutAnalitik
              data={dataDonut}
              tengahAngka={`${angka(Math.round(totalBeratHistori))}`}
              tengahLabel="kg total"
              satuan=" kg"
            />
          ) : (
            <p className="py-6 text-center text-[13px] text-abu">Belum ada transaksi penimbangan tercatat.</p>
          )}
        </div>

        <div className={`${KARTU_KORPORAT} flex flex-col justify-between p-5`}>
          <h2 className="font-sans text-[15px] font-semibold text-tinta">Tren Volume Mingguan</h2>
          {dataBatang.length > 0 ? (
            <GrafikBatangMini data={dataBatang} satuan="kg" />
          ) : (
            <div className="my-4">
              <CincinTarget
                persen={persenPartisipasi}
                judul={`${totalWarga} dari ${totalKapasitas} rumah`}
                subjudul="Terdaftar & terhubung ke jadwal rutin"
              />
            </div>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-garis pt-3 text-[12px]">
            <span className="text-abu">Partisipasi: <b className="text-tinta">{persenPartisipasi}%</b> ({totalWarga}/{totalKapasitas})</span>
            <Link href="/rt/riwayat" className="inline-flex items-center gap-1 font-semibold text-hutan hover:underline">
              <span>Detail</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        <div className={`${KARTU_KORPORAT} flex flex-col justify-between p-5`}>
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-[15px] font-semibold text-tinta">Arus Nilai & Offtaker</h2>
              <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-semibold text-hutan">
                {riwayat.minggu.length} minggu
              </span>
            </div>
            <p className="mt-3 text-[24px] font-bold tracking-tight text-tinta">
              {rupiah(offtake.estimasiJualOfftakerRp)}
            </p>
            <p className="text-[12px] text-abu">Proyeksi nilai serapan material ke pabrik mitra</p>
          </div>
          <div className="mt-4 grid gap-2 border-t border-garis pt-3 text-[12px]">
            <div className="flex justify-between">
              <span className="text-abu">Dibayarkan ke warga</span>
              <span className="font-semibold text-tinta">{rupiah(totalUangHistori)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-abu">Fee ekosistem (5%)</span>
              <span className="font-semibold text-hutan">{rupiah(offtake.marginEkosistemRp)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Action Alerts */}
      {(perlu.length > 0 || laporan > 0) && (
        <section aria-label="Perlu tindakan" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {perlu.length > 0 && (
            <Pengganti
              kunjungan={perlu.map((k) => ({ id: k.id, gang: k.gang, tanggal: k.tanggal }))}
              nama={perlu[0]!.pengepul}
              idLama={perlu.map((k) => k.pengepul_id)}
              petugas={petugas.filter((x) => x.aktif).map(({ id, nama }) => ({ id, nama }))}
            />
          )}
          {laporan > 0 && (
            <Link
              href="/rt/laporan"
              className={`${KARTU_KORPORAT} flex items-center gap-4 p-5 transition-colors hover:border-hutan/30 hover:bg-[#fafcfd]`}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-[#fefce8] text-[#a16207]">
                <WarningCircle weight="fill" size={22} />
              </span>
              <span className="flex-1">
                <b className="block text-[15px] font-semibold text-tinta">{laporan} nota memerlukan peninjauan</b>
                <span className="text-[13px] text-abu">Warga melaporkan selisih catatan timbangan</span>
              </span>
              <ArrowRight weight="bold" size={18} className="text-abu" />
            </Link>
          )}
        </section>
      )}

      {/* Onboarding Checklist if incomplete */}
      {baru && (
        <section className={`${KARTU_KORPORAT} p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-sans text-[16px] font-semibold text-tinta">Persiapan Operasional Wilayah</h2>
              <p className="text-[13px] text-abu">Lengkapi langkah awal agar penjemputan berjalan otomatis setiap minggu.</p>
            </div>
            <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-[12px] font-semibold text-tinta">
              {langkah.filter((l) => l.sudah).length} / {langkah.length} Selesai
            </span>
          </div>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {langkah.map((l, i) => {
              const isi = (
                <>
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold ${
                      l.sudah ? 'bg-hutan text-white' : 'bg-[#f4f6fa] text-tinta'
                    }`}
                  >
                    {l.sudah ? <Check weight="bold" size={14} /> : i + 1}
                  </span>
                  <span className={`text-[13px] leading-snug font-medium ${l.sudah ? 'text-abu line-through' : 'text-tinta'}`}>
                    {l.teks}
                  </span>
                </>
              );
              return (
                <li key={l.teks}>
                  {l.ke && !l.sudah ? (
                    <Link
                      href={l.ke}
                      className="flex h-full items-center gap-3 rounded-[12px] border border-garis bg-[#fafcfd] p-3.5 transition-colors hover:border-hutan/40 hover:bg-[#eef8f2]"
                    >
                      {isi}
                    </Link>
                  ) : (
                    <div className="flex h-full items-center gap-3 rounded-[12px] border border-garis bg-white p-3.5">{isi}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Main Two-Column Executive View */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr_1fr] xl:items-start">
        <section className={`${KARTU_KORPORAT} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-garis px-6 py-4">
            <div>
              <h2 className="font-sans text-[16px] font-semibold text-tinta">Agenda Penjemputan Minggu Ini</h2>
              <p className="text-[12px] text-abu">Klik baris wilayah untuk mengatur jadwal atau mengirim pengingat.</p>
            </div>
            <Link href="/rt/riwayat" className="text-[13px] font-semibold text-hutan hover:underline">
              Lihat Riwayat
            </Link>
          </div>

          {hariUrut.length > 0 ? (
            <div className="divide-y divide-garis">
              {hariUrut.map((hari) => {
                const ini = hari.tanggal === p.hariIni;
                return (
                  <div key={hari.tanggal} className="px-6 py-4">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-tinta">{hari.namaHari}</span>
                      <span className="text-[12px] text-abu">{tanggalPendek(hari.tanggal)}</span>
                      {ini && (
                        <span className="ml-1 rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-semibold text-hutan">
                          Hari Ini
                        </span>
                      )}
                    </div>
                    {hari.kunjungan.length > 0 ? (
                      <div className="grid gap-2">
                        {hari.kunjungan.map((k) => {
                          const st = statusBadge(k, p);
                          return (
                            <AturGang
                              key={k.id}
                              g={bahan.get(k.gang_id)!}
                              className="flex w-full items-center justify-between gap-4 rounded-[12px] border border-garis bg-[#fafcfd] px-4 py-3 text-left transition-colors hover:border-hutan/40 hover:bg-white"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-[14px] font-semibold text-tinta">{k.gang}</p>
                                <p className="mt-0.5 truncate text-[12px] text-abu">
                                  {jamIndo(k.jam)} · Petugas: {k.pengepul}
                                </p>
                              </div>
                              <span className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold ${st.kelas}`}>
                                {st.teks}
                              </span>
                            </AturGang>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[13px] text-abu">Tidak ada jadwal penjemputan hari ini.</p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-10 text-center text-[14px] text-abu">Belum ada jadwal penjemputan pada minggu ini.</div>
          )}
        </section>

        <div className="grid gap-6">
          <PeringkatWilayah gang={gang} />

          <section className={`${KARTU_KORPORAT} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-garis px-6 py-4">
            <div>
              <h2 className="font-sans text-[16px] font-semibold text-tinta">Direktori Wilayah</h2>
              <p className="text-[12px] text-abu">Tingkat partisipasi rumah tangga per wilayah</p>
            </div>
            <span className="rounded-full bg-[#f4f6fa] px-2.5 py-1 text-[12px] font-semibold text-tinta">
              {gang.length} area
            </span>
          </div>

          {gang.length > 0 ? (
            <ul className="divide-y divide-garis">
              {gang.map((g) => {
                const persen = g.jumlah_rumah > 0 ? Math.min(100, Math.round((g.warga / g.jumlah_rumah) * 100)) : 0;
                return (
                  <li key={g.id} className="px-6 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-tinta">{g.nama}</p>
                        <p className="mt-0.5 text-[12px] text-abu">
                          {g.hari ? `Setiap ${NAMA_HARI[g.hari]} · ${jamIndo(g.jam!)}` : 'Jadwal belum diatur'}
                          {g.pengepul ? ` · ${g.pengepul}` : ''}
                        </p>
                      </div>
                      <AturGang
                        g={bahan.get(g.id)!}
                        className="shrink-0 rounded-[8px] border border-garis bg-white px-3 py-1.5 text-[12px] font-semibold text-tinta transition-colors hover:bg-[#f4f6fa]"
                      >
                        Kelola
                      </AturGang>
                    </div>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-[12px]">
                        <span className="text-abu">
                          {g.warga} dari {g.jumlah_rumah} rumah
                        </span>
                        <span className="font-semibold text-tinta">{persen}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#eef2f6]">
                        <div className="h-full rounded-full bg-hutan transition-all" style={{ width: `${persen}%` }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-6 py-10 text-center text-[14px] text-abu">Belum ada wilayah terdaftar.</div>
          )}
        </section>
        </div>
      </div>
    </div>
  );
}

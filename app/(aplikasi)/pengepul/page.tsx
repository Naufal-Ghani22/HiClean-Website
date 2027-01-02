import { ArrowRight, ChartBar, Check, Clock, MapPin, Tag, Truck, UserCircle, Warning } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { TombolBerhalangan } from '@/komponen/pengepul/TombolBerhalangan';
import { TombolTiba } from '@/komponen/pengepul/TombolTiba';
import { rupiah } from '@/lib/angka';
import { skorPrioritasRute } from '@/lib/dampak';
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
  const estimasiPotensi = kantong * 4500;
  const beres = hariIni && rute.length > 0 && rute.every((k) => k.selesai_pada);
  const ruteCerdas = [...rute].sort((a, b) => skorPrioritasRute(b) - skorPrioritasRute(a));
  const prioritasUtamaId = ruteCerdas.find((k) => !k.selesai_pada && !k.berhalangan_pada && k.rumah > 0)?.id;

  const jumlahSelesaiTitik = rute.filter((k) => k.selesai_pada).length;
  const jumlahAktifTitik = rute.filter((k) => k.tiba_pada && !k.selesai_pada).length;
  const jumlahMenungguTitik = Math.max(0, rute.length - jumlahSelesaiTitik - jumlahAktifTitik);
  const persenRute = rute.length > 0 ? Math.round((jumlahSelesaiTitik / rute.length) * 100) : 0;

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

  const AKSI_MITRA = [
    { ke: '/pengepul/rekap', label: 'Rekap Muatan', Ikon: ChartBar, warna: 'bg-[#eef8f2] text-hutan' },
    { ke: '/pengepul/harga', label: 'Atur Tarif', Ikon: Tag, warna: 'bg-[#eff6ff] text-[#1d4ed8]' },
    { ke: '#kendala-rute', label: 'Berhalangan', Ikon: Warning, warna: 'bg-[#fefce8] text-[#a16207]' },
    { ke: '/pengepul/akun', label: 'Akun Mitra', Ikon: UserCircle, warna: 'bg-[#f4f6fa] text-tinta' },
  ];

  return (
    <div className="grid gap-4">
      <KepalaHalaman judul="Operasional Lapangan">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e9f0] bg-white px-3.5 py-1.5 text-[12px] font-bold text-tinta shadow-2xs">
            <Clock weight="bold" size={14} className="text-[#168f4d]" />
            <span>{hariIni ? `${NAMA_HARI[hariKe(utama)]} · Hari Ini` : hariTanggal(utama)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#eef8f2] px-3.5 py-1.5 text-[12px] font-bold text-[#168f4d]">
            <MapPin weight="fill" size={14} />
            <span>{rute.length} Titik Wilayah Terjadwal</span>
          </span>
        </div>
      </KepalaHalaman>

      {/* Clean Emerald Hero Banner (Consistent with Warga) + 4 Horizontal Action Cards + 1-Line Strip */}
      <section aria-label="Status rute dan aksi cepat" className="grid gap-4">
        <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#168f4d] via-[#127a44] to-[#0c4f38] px-6 py-5 text-white shadow-[0_14px_34px_-14px_rgba(22,143,77,0.42)] sm:px-7 sm:py-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
              maskImage: 'linear-gradient(120deg, transparent 20%, rgba(0,0,0,0.85) 100%)',
              WebkitMaskImage: 'linear-gradient(120deg, transparent 20%, rgba(0,0,0,0.85) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#4ade80]/15 blur-3xl"
          />

          <div className="relative z-10 grid items-center gap-5 sm:grid-cols-[1.2fr_1fr]">
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-white/16 px-3 py-0.5 text-[11px] font-semibold tracking-wide">
                {beres ? 'Rute Hari Ini Selesai' : 'Intip Muatan Sebelum Berangkat'}
              </span>
              <h2 className="mt-2.5 font-sans text-[22px] font-bold leading-tight tracking-tight text-white sm:text-[25px]">
                {rumah} Rumah dan {kantong} Kantong Siap Angkut
              </h2>
              <p className="mt-1 max-w-[46ch] text-[13px] leading-snug text-white/85">
                {totalSudah > 0
                  ? `Estimasi ±${Math.round(kantong * 2.5)} kg dengan ${totalSudah} dari ${rumah} rumah selesai dilayani.`
                  : `Estimasi ±${Math.round(kantong * 2.5)} kg dari ${rute.length} titik gang terjadwal.`}
              </p>
              <div className="mt-3.5">
                <Link
                  href="/pengepul/rekap"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[12px] font-bold text-[#0f5c42] shadow-xs transition hover:bg-[#f0fdf4]"
                >
                  <span>Tutup Hari &amp; Rekap</span>
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-[16px] border border-white/15 bg-black/18 px-5 py-4 backdrop-blur-xs">
              <div>
                <p className="text-[11px] font-medium text-white/80">Estimasi Potensi</p>
                <p className="mt-1 text-[26px] font-extrabold leading-none text-[#facc15] sm:text-[30px]">
                  {rupiah(Math.max(totalRupiah, estimasiPotensi))}
                </p>
              </div>
              <div className="h-9 w-px bg-white/15" />
              <div className="text-right">
                <p className="text-[11px] font-medium text-white/80">Sudah Dibayar</p>
                <p className="mt-1 text-[18px] font-bold leading-tight text-white">{rupiah(totalRupiah)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Action Cards (2x2 Mobile, 4-col Desktop — matching Warga) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {AKSI_MITRA.map(({ ke, label, Ikon, warna }) => (
            <Link
              key={ke}
              href={ke}
              className="group flex items-center gap-3 rounded-[16px] border border-[#e5e9f0] bg-white px-4 py-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#168f4d]/35 hover:shadow-[0_8px_20px_-8px_rgba(22,143,77,0.18)]"
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-[12px] ${warna}`}>
                <Ikon weight="fill" size={20} />
              </span>
              <span className="min-w-0 truncate text-[13px] font-bold text-tinta">{label}</span>
            </Link>
          ))}
        </div>

        {/* 1-Line Status Strip */}
        <Link
          href="/pengepul/rekap"
          className="flex items-center justify-between gap-3 rounded-full border border-[#e2e8f0] bg-white px-5 py-3 shadow-2xs transition-colors hover:bg-[#fafcfd]"
        >
          <span className="truncate text-[13px] font-semibold text-tinta">
            Status Rute: <span className="text-[#168f4d]">{jumlahSelesaiTitik} selesai</span> · {jumlahAktifTitik} menimbang · {jumlahMenungguTitik} menunggu
          </span>
          <span className="flex shrink-0 items-center text-[14px] font-bold text-[#168f4d]">
            {persenRute}%
          </span>
        </Link>
      </section>

      {/* Main Two-Column Layout — Balanced Stretch */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_1fr] lg:items-stretch">
        <section id="daftar-rute" aria-label="Daftar rute" className={`${KARTU_KORPORAT} flex h-full scroll-mt-20 flex-col justify-between overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-garis px-6 py-4">
            <div>
              <h2 className="font-sans text-[16px] font-semibold text-tinta">
                {beres ? 'Seluruh Rute Hari Ini Selesai' : 'Prioritas Rute Penjemputan'}
              </h2>
              <p className="text-[12px] text-abu">Diurutkan otomatis berdasarkan kesiapan rumah dan jumlah kantong warga.</p>
            </div>
            <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-[12px] font-semibold text-tinta">
              {rute.length} titik
            </span>
          </div>

          <ol className="divide-y divide-garis">
            {ruteCerdas.map((k, idx) => {
              const st = statusRute(k, p);
              const sedangGiliran = k.id === giliran;
              const isPrioritas = k.id === prioritasUtamaId;
              return (
                <li key={k.id} className="p-5 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-[10px] text-[13px] font-bold ${
                          st.kode === 'selesai'
                            ? 'bg-hutan text-white'
                            : sedangGiliran
                              ? 'bg-[#eef8f2] text-hutan ring-1 ring-hutan/30'
                              : 'bg-[#f4f6fa] text-abu'
                        }`}
                      >
                        {st.kode === 'selesai' ? <Check weight="bold" size={16} /> : String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-sans text-[16px] font-semibold text-tinta">{k.gang}</h3>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${st.kelas}`}>
                            {st.teks}
                          </span>
                          {isPrioritas && (
                            <span className="rounded-full bg-[#fefce8] px-2.5 py-0.5 text-[11px] font-semibold text-[#a16207]">
                              Prioritas Muatan
                            </span>
                          )}
                        </div>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-abu">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={14} /> {jamIndo(k.jam)}
                          </span>
                          <span>·</span>
                          <span>
                            {st.kode === 'selesai'
                              ? `${k.sudah} rumah · ${rupiah(k.rupiah)}`
                              : st.kode === 'tiba'
                                ? `${k.sudah} dari ${Math.max(k.rumah, k.sudah)} rumah selesai`
                                : k.rumah
                                  ? `${k.rumah} rumah siap (${k.kantong} kantong)`
                                  : `${k.jumlah_rumah} rumah terdaftar`}
                          </span>
                        </p>
                        {k.diganti && (
                          <p className="mt-1 text-[12px] font-medium text-hutan">
                            Menggantikan {k.pengepul_tetap}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${k.gang}, Tulangan, Sidoarjo`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#bbf7d0] bg-[#eef8f2] px-4 text-[12px] font-semibold text-[#168f4d] transition-colors hover:bg-[#168f4d] hover:text-white"
                      >
                        <MapPin weight="fill" size={14} />
                        <span>Arahkan</span>
                      </a>
                      <Link
                        href={`/pengepul/gang/${k.id}`}
                        className="inline-flex h-9 items-center rounded-[10px] border border-garis bg-white px-4 text-[13px] font-semibold text-tinta transition-colors hover:bg-[#f4f6fa]"
                      >
                        {st.kode === 'selesai' ? 'Lihat Catatan' : 'Buka Daftar Rumah'}
                      </Link>
                    </div>
                  </div>

                  {sedangGiliran && st.kode === 'hari_ini' && (
                    <div className="mt-4 pl-11">
                      <TombolTiba id={k.id} gang={k.gang} />
                    </div>
                  )}
                  {sedangGiliran && st.kode === 'tiba' && (
                    <div className="mt-4 pl-11">
                      <Link
                        href={`/pengepul/gang/${k.id}`}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-hutan px-5 text-[13px] font-semibold text-white transition-colors hover:bg-rimba"
                      >
                        <span>Lanjut Menimbang</span>
                        <ArrowRight weight="bold" size={15} />
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="border-t border-garis bg-[#fafcfd] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold text-tinta">Tutup Hari &amp; Rekap Setoran</p>
              <p className="text-[11px] text-abu">
                {beres ? 'Semua gang selesai. Periksa total kg dan uang dibayarkan.' : 'Lihat rekap sementara kilogram dan kas dibayarkan hari ini.'}
              </p>
            </div>
            <Link
              href="/pengepul/rekap"
              className="inline-flex h-10 items-center rounded-[10px] bg-hutan px-5 text-[13px] font-semibold text-white transition-colors hover:bg-rimba"
            >
              Tutup Hari &amp; Rekap
            </Link>
          </div>
        </section>

        <aside className="flex h-full flex-col gap-5">
          {!beres && rute.some((k) => !k.tiba_pada) && (
            <section id="kendala-rute" className={`${KARTU_KORPORAT} scroll-mt-6 p-5`}>
              <h2 className="font-sans text-[15px] font-semibold text-tinta">
                {rute.some((k) => k.berhalangan_pada) ? 'Status Berhalangan Terkirim' : 'Konfirmasi Kesiapan Rute'}
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-abu">
                {rute.some((k) => k.berhalangan_pada)
                  ? 'Pengelola wilayah sudah menerima pemberitahuan dan sedang menyiapkan petugas pengganti.'
                  : 'Jika berhalangan berangkat, laporkan lebih awal agar pengelola wilayah dapat menunjuk pengganti.'}
              </p>
              <div className="mt-4">
                <TombolBerhalangan
                  id={rute.filter((k) => !k.tiba_pada).map((k) => k.id)}
                  ya={!rute.some((k) => k.berhalangan_pada)}
                  hari={awalBesar(hariTanggal(utama))}
                />
              </div>
            </section>
          )}

          {hari.length > 1 && (
            <section className={`${KARTU_KORPORAT} overflow-hidden`}>
              <div className="border-b border-garis px-5 py-4">
                <h2 className="font-sans text-[15px] font-semibold text-tinta">Jadwal Rute Berikutnya</h2>
              </div>
              <ul className="divide-y divide-garis px-5">
                {hari.slice(1).map((t) => {
                  const r = semua.filter((k) => k.tanggal === t);
                  return (
                    <li key={t} className="py-3.5">
                      <p className="text-[14px] font-semibold text-tinta">{hariTanggal(t)}</p>
                      <p className="mt-0.5 text-[12px] text-abu">
                        {r.map((k) => k.gang).join(', ')}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="relative flex flex-1 flex-col justify-between gap-4 overflow-hidden rounded-[18px] bg-gradient-to-br from-[#0f172a] to-[#134e3a] p-5 text-white shadow-sm">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.14]"
              style={{
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)',
                backgroundSize: '16px 16px',
                maskImage: 'linear-gradient(140deg, transparent 25%, rgba(0,0,0,0.85) 100%)',
                WebkitMaskImage: 'linear-gradient(140deg, transparent 25%, rgba(0,0,0,0.85) 100%)',
              }}
            />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#86efac]">Ringkasan Lapangan</p>
                <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {persenRute}% rute
                </span>
              </div>
              <h3 className="mt-1.5 font-sans text-[17px] font-bold text-white">
                {totalSudah} dari {rumah} rumah selesai
              </h3>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-[#4ade80]"
                  style={{ width: `${rumah > 0 ? Math.max(8, Math.round((totalSudah / rumah) * 100)) : 0}%` }}
                />
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-2.5 rounded-[14px] border border-white/12 bg-black/20 p-3.5">
              <div>
                <p className="text-[11px] text-white/70">Siap Angkut</p>
                <p className="mt-0.5 text-[16px] font-extrabold text-[#facc15]">{kantong} kantong</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-white/70">Kas Dibayar</p>
                <p className="mt-0.5 text-[16px] font-bold text-white">{rupiah(totalRupiah)}</p>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap gap-2">
              <Link
                href="/pengepul/harga"
                className="inline-flex items-center rounded-full bg-[#168f4d] px-4 py-1.5 text-[12px] font-bold text-white transition hover:bg-[#19a358]"
              >
                Cek Harga Beli
              </Link>
              <Link
                href="/pengepul/rekap"
                className="inline-flex items-center rounded-full bg-white/12 px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-white/20"
              >
                Tutup Hari
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

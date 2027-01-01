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
          <p className="text-[12px] font-semibold text-abu">Total Pembayaran Tunai</p>
          <p className="mt-2 text-[28px] font-bold tracking-tight text-tinta">{rupiah(totalRupiah)}</p>
          <p className="mt-1 text-[12px] text-abu">Akumulasi rute aktif saat ini</p>
        </div>
      </section>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        {/* Left: Route Stops */}
        <section aria-label="Daftar rute" className={`${KARTU_KORPORAT} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-garis px-6 py-4">
            <div>
              <h2 className="font-sans text-[16px] font-semibold text-tinta">
                {beres ? 'Seluruh Rute Hari Ini Selesai' : 'Daftar Rute Penjemputan'}
              </h2>
              <p className="text-[12px] text-abu">Konfirmasi kedatangan di lokasi untuk mulai mencatat timbangan warga.</p>
            </div>
            <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-[12px] font-semibold text-tinta">
              {rute.length} titik
            </span>
          </div>

          <ol className="divide-y divide-garis">
            {rute.map((k, idx) => {
              const st = statusRute(k, p);
              const bisaBuka = st.kode === 'tiba' || st.kode === 'selesai';
              const sedangGiliran = k.id === giliran;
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

                    {bisaBuka && (
                      <Link
                        href={`/pengepul/gang/${k.id}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-garis bg-white px-3.5 text-[13px] font-semibold text-tinta transition-colors hover:bg-[#f4f6fa]"
                      >
                        <span>{st.kode === 'selesai' ? 'Lihat Catatan' : 'Buka Daftar Rumah'}</span>
                        <ArrowRight weight="bold" size={14} />
                      </Link>
                    )}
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

          {beres && (
            <div className="border-t border-garis bg-[#fafcfd] px-6 py-4">
              <Link
                href="/pengepul/rekap"
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-hutan px-5 text-[13px] font-semibold text-white transition-colors hover:bg-rimba"
              >
                <span>Lihat Rekap Hari Ini</span>
                <ArrowRight weight="bold" size={15} />
              </Link>
            </div>
          )}
        </section>

        {/* Right: Availability & Upcoming Schedule */}
        <aside className="grid gap-6">
          {!beres && rute.some((k) => !k.tiba_pada) && (
            <section className={`${KARTU_KORPORAT} p-5`}>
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
        </aside>
      </div>
    </div>
  );
}

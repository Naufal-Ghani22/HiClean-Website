import { MapPin, NavigationArrow, Truck } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { rupiah } from '@/lib/angka';
import { skorPrioritasRute } from '@/lib/dampak';
import { ruteDepan } from '@/lib/data/pengepul';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { hariTanggal, jamIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Peta & Urutan Rute' };

export default async function HalamanRutePengepul() {
  const p = await wajib('pengepul');
  const semua = await ruteDepan(p);
  const hari = [...new Set(semua.map((k) => k.tanggal))];
  const utama = hari[0];
  const rute = utama ? semua.filter((k) => k.tanggal === utama) : [];
  const ruteUrut = [...rute].sort((a, b) => skorPrioritasRute(b) - skorPrioritasRute(a));
  const aktif = ruteUrut.find((k) => !k.selesai_pada && !k.berhalangan_pada) ?? ruteUrut[0];

  if (!utama) {
    return (
      <div className="grid gap-6">
        <KepalaHalaman judul="Peta & Urutan Rute" keterangan={p.nama_wilayah} />
        <Kosong ikon={<Truck weight="fill" size={28} />} judul="Belum ada rute aktif">
          Jadwal rute wilayah akan tampil di sini setelah ditetapkan pengelola RT.
        </Kosong>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Peta & Navigasi Rute"
        keterangan={`Rute Operasional Terjadwal · ${hariTanggal(utama)} · ${ruteUrut.length} Titik Gang`}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-stretch">
        {/* Peta Navigasi Wilayah Gojek-style */}
        <section className="overflow-hidden rounded-[22px] border border-[#e5e9f0] bg-white shadow-[0_6px_24px_-12px_rgba(15,23,42,0.1)]">
          <div className="relative h-64 w-full overflow-hidden bg-[#eef3ee] sm:h-72">
            <img
              src="/gambar/peta-tulangan-gojek.jpg"
              alt="Peta rute wilayah Tulangan, Sidoarjo"
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />

            <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-tinta shadow-sm">
                <span className="size-2 rounded-full bg-[#168f4d]" />
                Wilayah Tulangan · Sidoarjo
              </span>
              {aktif && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${aktif.gang}, Tulangan, Sidoarjo`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0284c7] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-sm hover:bg-[#0369a1]"
                >
                  <NavigationArrow weight="fill" size={13} />
                  <span>Navigasi Google Maps</span>
                </a>
              )}
            </div>

            {ruteUrut.slice(0, 3).map((k, idx) => {
              const pos =
                idx === 0
                  ? 'left-[20%] top-[52%] bg-[#168f4d]'
                  : idx === 1
                    ? 'right-[22%] top-[34%] bg-[#f97316]'
                    : 'left-[52%] bottom-[22%] bg-[#0284c7]';
              return (
                <div
                  key={k.id}
                  className={`absolute flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white shadow-md ring-2 ring-white ${pos}`}
                >
                  <span>{idx + 1}</span>
                  <span>{k.gang}</span>
                </div>
              );
            })}
          </div>

          {aktif && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#168f4d]">Tujuan Prioritas Berikutnya</p>
                <p className="mt-0.5 text-[17px] font-extrabold text-tinta">{aktif.gang}</p>
                <p className="mt-0.5 text-[12px] text-abu">
                  {aktif.rumah} rumah siap · {aktif.kantong} kantong · Pukul {jamIndo(aktif.jam)}
                </p>
              </div>
              <Link
                href={`/pengepul/gang/${aktif.id}`}
                className="inline-flex h-10 items-center rounded-full bg-[#168f4d] px-5 text-[13px] font-bold text-white transition hover:bg-rimba"
              >
                Mulai Operasional Gang
              </Link>
            </div>
          )}
        </section>

        {/* Urutan Titik Gang & Navigasi */}
        <section className="flex flex-col rounded-[22px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="mb-4 flex items-center justify-between border-b border-garis pb-3">
            <div>
              <h2 className="font-sans text-[15px] font-bold text-tinta">Urutan Kunjungan Gang</h2>
              <p className="text-[12px] text-abu">Ketuk Arahkan untuk membuka peta atau Buka untuk menimbang.</p>
            </div>
            <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-bold text-[#168f4d]">
              {ruteUrut.length} titik
            </span>
          </div>

          <ol className="grid gap-3.5">
            {ruteUrut.map((k, idx) => {
              const s = bacaStatus(k, p.sekarang);
              const badge =
                s === 'selesai'
                  ? 'bg-[#eef8f2] text-[#168f4d]'
                  : s === 'tiba'
                    ? 'bg-[#e0f2fe] text-[#0369a1]'
                    : 'bg-[#f4f6fa] text-tinta';
              const labelStatus = s === 'selesai' ? 'Selesai' : s === 'tiba' ? 'Di Lokasi' : 'Siap';
              return (
                <li
                  key={k.id}
                  className="flex flex-col gap-3.5 rounded-[18px] border border-[#e5e9f0] bg-white p-4 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] transition-all hover:border-[#168f4d]/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#168f4d] text-[13px] font-extrabold text-white">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[14px] font-bold text-tinta">{k.gang}</p>
                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge}`}>
                          {labelStatus}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[12px] text-abu">
                        {jamIndo(k.jam)} · {k.rumah} rumah ({k.kantong} kantong)
                        {k.rupiah > 0 ? ` · ${rupiah(k.rupiah)}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${k.gang}, Tulangan, Sidoarjo`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#bbf7d0] bg-[#eef8f2] px-4 text-[12px] font-bold text-[#168f4d] transition-colors hover:bg-[#168f4d] hover:text-white"
                    >
                      <MapPin weight="fill" size={14} />
                      <span>Arahkan</span>
                    </a>
                    <Link
                      href={`/pengepul/gang/${k.id}`}
                      className="inline-flex h-9 items-center rounded-[10px] bg-[#168f4d] px-4 text-[12px] font-bold text-white transition-colors hover:bg-rimba"
                    >
                      Buka
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}

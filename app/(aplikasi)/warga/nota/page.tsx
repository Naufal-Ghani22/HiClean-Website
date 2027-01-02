import { CaretRight, Receipt } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { GrafikBatangMini } from '@/komponen/dasar/GrafikDasbor';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { angka, kg, rupiah } from '@/lib/angka';
import { hitungDampakLingkungan } from '@/lib/dampak';
import { daftarNota } from '@/lib/data/warga';
import { wajib } from '@/lib/sesi';
import { hariTanggal, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Arsip Nota Warga' };

const KARTU_KORPORAT = 'rounded-[18px] border border-[#e5e9f0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]';

export default async function HalamanNota() {
  const p = await wajib('warga');
  const nota = await daftarNota(p);
  const uang = nota.reduce((a, n) => a + n.total, 0);
  const berat = nota.reduce((a, n) => a + n.berat, 0);
  const dampak = hitungDampakLingkungan(berat);

  const dataGrafik = [...nota]
    .slice(0, 6)
    .reverse()
    .map((n) => ({
      label: tanggalPendek(n.tanggal),
      nilai: Math.round(n.berat * 10) / 10,
    }));

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Arsip Nota & Transaksi"
        keterangan="Lihat catatan hasil penimbangan dan bukti pembayaran tunai dari rumah Anda."
      />

      {nota.length > 0 && (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr] lg:items-stretch">
          <div className={`${KARTU_KORPORAT} flex flex-col justify-between gap-3.5 p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#bbf7d0] bg-[#eef8f2]/80 px-4 py-3.5">
              <div className="flex items-center gap-3.5">
                <img
                  src="/gambar/ikon-penjualan.jpg"
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 shrink-0 rounded-[12px] border border-[#bbf7d0] bg-white object-cover"
                />
                <div>
                  <p className="text-[11px] font-semibold text-[#168f4d]">Total Hasil Penjualan</p>
                  <p className="mt-0.5 text-[24px] font-extrabold leading-none tracking-tight text-[#0f5c42]">
                    {rupiah(uang)}
                  </p>
                  <p className="mt-1 text-[11px] text-abu">
                    Rata-rata {rupiah(Math.round(uang / Math.max(1, nota.length)))} per transaksi
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#bbf7d0] bg-white px-3 py-1 text-[11px] font-semibold text-[#168f4d]">
                {nota.length} transaksi tercatat
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-[14px] border border-garis bg-[#fafcfd] px-4 py-3.5">
                <img
                  src="/gambar/ikon-material.jpg"
                  alt=""
                  width={44}
                  height={44}
                  className="size-11 shrink-0 rounded-[12px] border border-garis object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-abu">Total Material</p>
                  <p className="mt-0.5 truncate text-[18px] font-bold text-tinta">
                    {kg(Math.round(berat * 100) / 100)}
                  </p>
                  <p className="text-[11px] text-abu">Terverifikasi timbangan</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-[14px] border border-garis bg-[#fafcfd] px-4 py-3.5">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-[12px] border border-[#bbf7d0] bg-gradient-to-br from-[#ecfdf5] via-[#d1fae5] to-[#a7f3d0] shadow-2xs"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M19.5 4.5C12.5 4.5 6.5 9 6 16.5C6 17.5 6.8 18.2 7.8 18C14.8 16.8 19.5 11.5 19.5 4.5Z"
                      fill="#168f4d"
                    />
                    <path
                      d="M6 18.5C8.5 15 11.8 12.2 16 9.5"
                      stroke="#ecfdf5"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <circle cx="17.5" cy="17.5" r="2.2" fill="#34d399" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-abu">Emisi Dicegah</p>
                  <p className="mt-0.5 truncate text-[18px] font-bold text-tinta">{angka(dampak.emisiKg)} kg</p>
                  <p className="text-[11px] text-abu">Setara {angka(dampak.pohonSetara)} pohon</p>
                </div>
              </div>
            </div>
          </div>

          <div className={`${KARTU_KORPORAT} flex flex-col justify-between p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-semibold text-abu">Tren Berat Penimbangan Terakhir</p>
              <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-semibold text-[#168f4d]">
                6 catatan terakhir
              </span>
            </div>
            <GrafikBatangMini data={dataGrafik} satuan="kg" />
          </div>
        </section>
      )}

      {nota.length === 0 ? (
        <Kosong ikon={<Receipt weight="fill" size={28} />} judul="Belum ada nota tercatat">
          Nota digital muncul otomatis setelah barang Anda ditimbang dan dibayar saat penjemputan.
        </Kosong>
      ) : (
        <section className={`${KARTU_KORPORAT} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-garis px-6 py-4">
            <div>
              <h2 className="font-sans text-[16px] font-bold text-tinta">Riwayat Nota Penimbangan</h2>
              <p className="text-[12px] text-abu">Klik baris nota untuk memeriksa rincian item, menyetujui, atau melaporkan selisih.</p>
            </div>
            <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-[12px] font-semibold text-tinta">
              {nota.length} nota
            </span>
          </div>

          <div className="divide-y divide-garis">
            {nota.map((n) => (
              <Link
                key={n.id}
                href={`/warga/nota/${n.id}`}
                className="grid grid-cols-[1fr_auto] items-center gap-4 px-6 py-4 transition-colors hover:bg-[#fafcfd] sm:grid-cols-[1.2fr_1fr_auto_auto]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-[15px] font-semibold text-tinta">{hariTanggal(n.tanggal)}</b>
                    {!n.dibuka && (
                      <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-bold text-[#168f4d]">
                        Baru
                      </span>
                    )}
                    {n.dilaporkan && (
                      <span className="rounded-full bg-[#fefce8] px-2.5 py-0.5 text-[11px] font-bold text-[#a16207]">
                        Diperiksa
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] text-abu">No. {n.nomor}</p>
                </div>

                <div className="hidden sm:block">
                  <p className="text-[13px] font-medium text-tinta">{angka(n.berat)} kg</p>
                  <p className="truncate text-[12px] text-abu">{n.jenis}</p>
                </div>

                <p className="text-right text-[16px] font-bold text-tinta">{rupiah(n.total)}</p>
                <CaretRight weight="bold" size={16} className="hidden text-abu sm:block" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

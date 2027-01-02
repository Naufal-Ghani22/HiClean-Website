import { ChartBar } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { DonutAnalitik } from '@/komponen/dasar/GrafikDasbor';
import { IkonBarang } from '@/komponen/dasar/IkonBarang';
import { DaftarNotaRekap } from '@/komponen/pengepul/DaftarNotaRekap';
import { KARTU } from '@/komponen/dasar/gaya';
import { Kosong, KepalaHalaman } from '@/komponen/dasar/Halaman';
import { angka, kg, rupiah } from '@/lib/angka';
import { hitungEkonomiOfftake } from '@/lib/dampak';
import { rekapPengepul } from '@/lib/data/pengepul';
import { wajib } from '@/lib/sesi';
import { hariTanggal, tanggalPendek } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Rekap' };

function fotoMaterial(nama: string): string | null {
  const k = nama.toLowerCase();
  if (k.includes('kardus')) return '/gambar/mat-kardus.jpg';
  if (k.includes('botol') || k.includes('plastik')) return '/gambar/mat-botol.jpg';
  if (k.includes('besi') || k.includes('logam')) return '/gambar/mat-besi.jpg';
  if (k.includes('kertas') || k.includes('koran') || k.includes('buku')) return '/gambar/mat-kertas.jpg';
  if (k.includes('aluminium') || k.includes('kaleng')) return '/gambar/mat-aluminium.jpg';
  return null;
}

export default async function Rekap({ searchParams }: { searchParams: Promise<{ tanggal?: string }> }) {
  const p = await wajib('pengepul');
  const { hari, pilih, jenis, nota } = await rekapPengepul(p, (await searchParams).tanggal);
  if (!pilih) return <div className="max-w-[760px]"><KepalaHalaman judul="Rekap" /><Kosong ikon={<ChartBar weight="fill" size={32} />} judul="Belum ada yang ditimbang">Setelah nota pertama tersimpan, berat dan uangnya dijumlahkan di sini.</Kosong></div>;
  const puncak = Math.max(...jenis.map((j) => j.berat));
  const offtake = hitungEkonomiOfftake(pilih.rupiah);
  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Rekap & Tutup Hari"
        keterangan="Ringkasan resmi hasil penimbangan material terpilah dan realisasi pembayaran tunai kepada warga."
      />

      <nav aria-label="Pilih tanggal" className="-mx-5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
        <ul className="flex gap-2">
          {hari.map((h) => (
            <li key={h.tanggal}>
              <Link
                href={`/pengepul/rekap?tanggal=${h.tanggal}`}
                scroll={false}
                aria-current={h.tanggal === pilih.tanggal ? 'true' : undefined}
                className={`inline-flex h-10 items-center rounded-full px-4 text-[13px] font-bold whitespace-nowrap transition-colors ${
                  h.tanggal === pilih.tanggal
                    ? 'bg-[#168f4d] text-white shadow-xs'
                    : 'border border-[#e5e9f0] bg-white text-tinta hover:bg-[#eef8f2]'
                }`}
              >
                {tanggalPendek(h.tanggal)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Clean Emerald Summary Card */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#168f4d] via-[#127a44] to-[#0c4f38] px-6 py-5 text-white shadow-[0_14px_34px_-14px_rgba(22,143,77,0.4)] sm:px-7 sm:py-6">
        <div className="grid items-center gap-4 sm:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="inline-block rounded-full bg-white/16 px-3 py-0.5 text-[11px] font-semibold">
              {hariTanggal(pilih.tanggal)}
            </span>
            <h2 className="mt-2 font-sans text-[32px] font-extrabold leading-none tracking-tight text-white sm:text-[38px]">
              {kg(pilih.berat)}
            </h2>
            <p className="mt-1.5 text-[13px] text-white/85">
              Total muatan tertimbang dari {pilih.rumah} rumah warga
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-[16px] border border-white/15 bg-black/18 px-5 py-4">
            <div>
              <p className="text-[11px] font-medium text-white/80">Uang Dibayarkan</p>
              <p className="mt-1 text-[24px] font-extrabold leading-none text-[#facc15]">
                {rupiah(pilih.rupiah)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-white/80">Rumah Dilayani</p>
              <p className="mt-1 text-[20px] font-bold text-white">{pilih.rumah}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[12px] font-semibold text-abu">Estimasi Jual ke Offtaker</p>
          <p className="mt-1.5 text-[22px] font-bold text-tinta">{rupiah(offtake.estimasiJualOfftakerRp)}</p>
          <p className="mt-1 text-[12px] text-abu">Harga serapan gudang mitra</p>
        </div>
        <div className="rounded-[18px] border border-[#bbf7d0] bg-[#eef8f2]/70 p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[12px] font-semibold text-[#168f4d]">Estimasi Margin Bersih Mitra</p>
          <p className="mt-1.5 text-[22px] font-bold text-[#0f5c42]">{rupiah(offtake.marginBersihPengepulRp)}</p>
          <p className="mt-1 text-[12px] text-abu">Selisih setelah bayar warga &amp; fee</p>
        </div>
        <div className="rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[12px] font-semibold text-abu">Fee Ekosistem ECOVA (5%)</p>
          <p className="mt-1.5 text-[22px] font-bold text-tinta">{rupiah(offtake.marginEkosistemRp)}</p>
          <p className="mt-1 text-[12px] text-abu">Jaminan rute &amp; penyaluran pasokan</p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-stretch">
        <div className="rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="mb-3 text-[12px] font-semibold text-abu">Komposisi Muatan Hari Ini</p>
          <DonutAnalitik
            data={jenis.map((j, idx) => ({
              label: j.nama,
              nilai: Math.round(j.berat * 10) / 10,
              warna: ['#168f4d', '#0284c7', '#f59e0b', '#6366f1', '#ec4899'][idx % 5]!,
            }))}
            tengahAngka={`${angka(pilih.berat)}`}
            tengahLabel="kg total"
            satuan=" kg"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="flex flex-col justify-center rounded-[14px] border border-garis bg-[#fafcfd] px-4 py-3">
            <p className="text-[11px] font-semibold text-abu">Rata-rata Berat</p>
            <p className="mt-1 text-[20px] font-extrabold text-tinta">
              {kg(Math.round((pilih.berat / Math.max(1, pilih.rumah)) * 10) / 10)}
            </p>
            <p className="mt-0.5 text-[11px] text-abu">per rumah warga</p>
          </div>
          <div className="flex flex-col justify-center rounded-[14px] border border-[#bbf7d0] bg-[#eef8f2]/70 px-4 py-3">
            <p className="text-[11px] font-semibold text-[#168f4d]">Rata-rata Bayar</p>
            <p className="mt-1 text-[20px] font-extrabold text-[#0f5c42]">
              {rupiah(Math.round(pilih.rupiah / Math.max(1, pilih.rumah)))}
            </p>
            <p className="mt-0.5 text-[11px] text-abu">tunai per transaksi</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-stretch">
        <section className="flex flex-col rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="mb-3.5 flex items-center justify-between border-b border-garis pb-3">
            <h2 className="font-sans text-[15px] font-bold text-tinta">Isi Muatan per Material</h2>
            <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-bold text-[#168f4d]">
              {jenis.length} jenis
            </span>
          </div>

          <ul className="grid gap-2.5">
            {jenis.map((j) => {
              const foto = fotoMaterial(j.nama);
              return (
                <li
                  key={j.nama}
                  className="grid grid-cols-[44px_1fr] items-center gap-3 rounded-[14px] border border-[#e5e9f0] bg-[#fafcfd] px-3.5 py-2.5"
                >
                  {foto ? (
                    <img
                      src={foto}
                      alt={j.nama}
                      width={44}
                      height={44}
                      className="size-11 rounded-full border border-[#e5e9f0] object-cover"
                    />
                  ) : (
                    <span className="grid size-11 place-items-center rounded-full border border-[#bbf7d0] bg-[#eef8f2]">
                      <IkonBarang ikon={j.ikon} className="size-6" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="truncate font-bold text-tinta">
                        {j.nama} <span className="ml-1 font-medium text-abu">{angka(j.berat)} kg</span>
                      </span>
                      <b className="shrink-0 font-bold text-tinta">{rupiah(j.rupiah)}</b>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e2e8f0]">
                      <div
                        className="h-full rounded-full bg-[#168f4d]"
                        style={{ width: `${(j.berat / puncak) * 100}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <DaftarNotaRekap
          nota={nota.map((n) => ({
            id: n.id,
            no_rumah: n.no_rumah,
            nama: n.nama,
            gang: n.gang,
            total: n.total,
          }))}
          tanggalTeks={hariTanggal(pilih.tanggal)}
        />
      </div>
    </div>
  );
}

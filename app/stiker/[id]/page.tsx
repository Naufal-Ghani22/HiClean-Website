import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { Logo } from '@/komponen/dasar/Logo';
import { TombolCetak } from '@/komponen/rt/TombolCetak';
import { asalSitus } from '@/lib/alamat';
import { daftarGang } from '@/lib/data/rt';
import { uuidSah } from '@/lib/data/umum';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Stiker nomor rumah', robots: { index: false } };

/** Satu stiker per rumah. Kode QR-nya mengisi kode gang dan nomor rumah di halaman daftar. */
export default async function Stiker({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await wajib('pengelola');
  const gang = uuidSah(id) ? (await daftarGang(p)).find((g) => g.id === id) : undefined;
  if (!gang) notFound();
  const asal = await asalSitus();
  const isi = await Promise.all(Array.from({ length: gang.jumlah_rumah }, async (_, i) => ({
    no: i + 1,
    qr: await QRCode.toString(`${asal}/daftar?kode=${gang.kode}&rumah=${i + 1}`, { type: 'svg', margin: 0, color: { dark: '#12241d', light: '#ffffff00' } }),
  })));
  return (
    <main className="min-h-dvh bg-latar px-4 py-8 print:bg-white print:p-0">
      <style>{'@page { size: A4; margin: 10mm } @media print { * { print-color-adjust: exact; -webkit-print-color-adjust: exact } }'}</style>
      <div className="tanpa-cetak mx-auto mb-6 flex max-w-[860px] flex-wrap items-center justify-between gap-4"><div><h1 className="text-[26px]">Stiker {gang.nama}</h1><p className="text-abu">{gang.jumlah_rumah} rumah, enam stiker per lembar A4</p></div><TombolCetak>Cetak stiker</TombolCetak></div>
      <ul className="mx-auto grid max-w-[860px] grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-[4mm]">
        {isi.map((s) => (
          <li key={s.no} className="flex break-inside-avoid items-center gap-5 rounded-besar border-2 border-hutan bg-white p-5 print:h-[86mm]">
            <div className="flex flex-1 flex-col self-stretch">
              <p className="font-bold">{gang.nama}</p>
              <p className="angka mt-3 text-[76px] text-hutan">{s.no}</p>
              <p className="mt-2 text-[15px] leading-snug text-abu">Pindai untuk daftar sebagai rumah ini</p>
              <Logo className="mt-auto h-6 self-start pt-0" />
            </div>
            <div className="size-[132px] shrink-0 [&_svg]:size-full" role="img" aria-label={`Kode QR rumah nomor ${s.no}`} dangerouslySetInnerHTML={{ __html: s.qr }} />
          </li>
        ))}
      </ul>
    </main>
  );
}

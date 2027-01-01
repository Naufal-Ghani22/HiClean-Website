import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { Logo } from '@/komponen/dasar/Logo';
import { TombolCetak } from '@/komponen/rt/TombolCetak';
import { rupiah } from '@/lib/angka';
import { pengingatGang } from '@/lib/data/rt';
import { uuidSah } from '@/lib/data/umum';
import { wajib } from '@/lib/sesi';
import { jamIndo, NAMA_HARI } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Poster gang', robots: { index: false } };

/** Poster A4 untuk ditempel di mulut gang. QR-nya langsung mengisi kode gang di halaman daftar. */
export default async function Poster({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await wajib('pengelola');
  const isi = uuidSah(id) ? await pengingatGang(p, id) : null;
  if (!isi?.gang.hari) notFound();
  const { gang, harga } = isi;
  const h = await headers();
  const alamat = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}/daftar?kode=${gang.kode}`;
  const qr = await QRCode.toString(alamat, { type: 'svg', margin: 0, color: { dark: '#12241d', light: '#ffffff00' } });
  return (
    <main className="min-h-dvh bg-latar px-4 py-8 print:bg-white print:p-0">
      <style>{'@page { size: A4; margin: 0 } @media print { .poster { width: 210mm !important; height: 296mm !important; border-radius: 0 !important } * { print-color-adjust: exact; -webkit-print-color-adjust: exact } }'}</style>
      <div className="tanpa-cetak mx-auto mb-6 flex max-w-[794px] items-center justify-between gap-4"><p className="text-abu">Ukuran A4. Tempel di mulut gang.</p><TombolCetak /></div>
      <article className="poster mx-auto flex w-full max-w-[794px] flex-col rounded-[20px] bg-hutan p-[clamp(28px,7vw,60px)] text-white sm:min-h-[1123px]">
        <span className="plang plang-terang self-start text-[clamp(30px,8vw,58px)]">{gang.nama}</span>
        <p className="font-rambu mt-[clamp(36px,9vw,84px)] text-[clamp(44px,12.4vw,104px)] leading-[0.98] font-extrabold tracking-[-0.03em]">Setiap {NAMA_HARI[gang.hari!]}, {jamIndo(gang.jam!)}</p>
        <p className="mt-6 max-w-[20ch] text-[clamp(20px,4vw,31px)] leading-snug text-white/90">{gang.pengepul} lewat menjemput barang bekas, berapa pun isinya.</p>
        {harga.length > 0 && <ul className="mt-10 grid grid-cols-2 gap-x-10 border-t-2 border-white/25 text-[clamp(16px,2.7vw,21px)]">{harga.slice(0, 8).map((x) => <li key={x.id} className="flex justify-between gap-3 border-b border-white/20 py-2.5"><span>{x.nama}</span><b>{rupiah(x.per_kg!)}</b></li>)}</ul>}
        <div className="mt-auto pt-10"><div className="flex items-center gap-[clamp(18px,4vw,36px)] rounded-[28px] bg-white p-[clamp(18px,4vw,34px)] text-tinta max-sm:flex-col max-sm:items-start">
          <div className="size-[190px] shrink-0 [&_svg]:size-full" role="img" aria-label="Kode QR pendaftaran" dangerouslySetInnerHTML={{ __html: qr }} />
          <div><p className="font-rambu text-[30px] leading-tight font-extrabold">Pindai untuk daftar</p><p className="mt-2 text-[18px] text-abu">Atau tulis kode gang ini:</p><p className="angka mt-3 text-[clamp(32px,6vw,46px)] tracking-[0.03em]">{gang.kode}</p><Logo className="mt-5 h-8" /></div>
        </div></div>
      </article>
    </main>
  );
}

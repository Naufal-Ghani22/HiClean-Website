import { CaretRight, Receipt } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { KARTU } from '@/komponen/dasar/gaya';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { angka, kg, rupiah } from '@/lib/angka';
import { daftarNota } from '@/lib/data/warga';
import { wajib } from '@/lib/sesi';
import { hariTanggal } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Nota' };

export default async function HalamanNota() {
  const p = await wajib('warga');
  const nota = await daftarNota(p);
  const uang = nota.reduce((a, n) => a + n.total, 0);
  const berat = nota.reduce((a, n) => a + n.berat, 0);
  return (
    <div className="max-w-[760px]">
      <KepalaHalaman judul={nota.length ? `${rupiah(uang)} dari ${nota.length} jemputan` : 'Nota'} keterangan={nota.length ? `${kg(Math.round(berat * 100) / 100)} barang bekas dari rumahmu sudah terjual.` : undefined} />
      {nota.length === 0 ? (
        <Kosong ikon={<Receipt weight="fill" size={32} />} judul="Belum ada nota">Nota muncul otomatis setelah barangmu ditimbang dan dibayar di depan rumah.</Kosong>
      ) : (
        <ul className="grid grid-cols-1 gap-2.5">
          {nota.map((n) => (
            <li key={n.id}>
              <Link href={`/warga/nota/${n.id}`} className={`${KARTU} flex items-center gap-3 px-5 py-4 sm:gap-4 transition-colors hover:bg-embun`}>
                <span className="min-w-0 flex-1">
                  <b className="block text-[17px]">{hariTanggal(n.tanggal)}</b>
                  <span className="block truncate text-abu">{angka(n.berat)} kg | {n.jenis}</span>
                </span>
                {!n.dibuka && <b className="rounded-kecil bg-kuning px-2.5 py-1 text-[14px] text-kopi">Baru</b>}
                {n.dilaporkan && <b className="rounded-kecil bg-kuning-muda px-2.5 py-1 text-[14px] text-[#6b4a00]">Diperiksa</b>}
                <b className="angka pt-1 text-[22px]">{rupiah(n.total)}</b>
                <CaretRight weight="bold" size={18} className="shrink-0 text-hutan max-sm:hidden" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

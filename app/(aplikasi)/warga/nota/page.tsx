import { CaretRight, Receipt } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { KARTU, lencana } from '@/komponen/dasar/gaya';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { angka, rupiah } from '@/lib/angka';
import { daftarNota } from '@/lib/data/warga';
import { wajib } from '@/lib/sesi';
import { hariTanggal } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Nota' };

export default async function HalamanNota() {
  const p = await wajib('warga');
  const nota = await daftarNota(p);
  if (!nota.length) return <div className="max-w-[720px]"><KepalaHalaman judul="Nota" /><Kosong ikon={<Receipt weight="fill" size={32} />} judul="Belum ada nota">Setelah barangmu ditimbang dan dibayar, notanya muncul di sini.</Kosong></div>;
  const berat = nota.reduce((a, n) => a + n.berat, 0);
  return (
    <div className="max-w-[820px]">
      <KepalaHalaman judul={rupiah(nota.reduce((a, n) => a + n.total, 0))} keterangan={`Dari ${angka(Math.round(berat * 10) / 10)} kg barang di ${nota.length} nota`} />
      <ul className={`${KARTU} divide-y divide-garis overflow-hidden`}>
        {nota.map((n) => (
          <li key={n.id}>
            <Link href={`/warga/nota/${n.id}`} className="flex min-h-[84px] items-center gap-4 px-5 py-4 transition-colors hover:bg-embun sm:px-7">
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2"><b className="text-[17px]">{hariTanggal(n.tanggal)}</b>{n.dilaporkan ? <span className={lencana('perhatian')}>Diperiksa</span> : !n.dibuka ? <span className={lencana('baik')}>Baru</span> : !n.disetujui && <span className={lencana('perhatian')}>Belum dicocokkan</span>}</span>
                <span className="mt-0.5 block truncate text-abu">{angka(n.berat)} kg | {n.jenis}</span>
              </span>
              <b className="angka pt-1 text-[22px]">{rupiah(n.total)}</b>
              <CaretRight weight="bold" size={18} className="shrink-0 text-abu" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { BilahContoh } from '@/komponen/BilahContoh';
import { PenampungKabar } from '@/komponen/dasar/Kabar';
import { Navigasi } from '@/komponen/Navigasi';
import { Segarkan } from '@/komponen/Segarkan';
import { keadaanContoh } from '@/lib/data/contoh';
import { notaBelumDibuka } from '@/lib/data/warga';
import { pengguna } from '@/lib/sesi';
import { hariTanggal, jamIndo } from '@/lib/waktu';

const LABEL_PERAN = {
  warga: 'Penghuni / Warga',
  pengepul: 'Mitra Pengumpul',
  pengelola: 'Pengelola Wilayah',
} as const;

export default async function KerangkaAplikasi({ children }: { children: ReactNode }) {
  const p = await pengguna();
  if (!p) redirect('/masuk');
  const contoh = await keadaanContoh(p);
  const baru = p.peran === 'warga' ? await notaBelumDibuka(p) : 0;
  const h = await headers();
  const asal = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
  const tempat = p.nama_gang ? `${p.nama_gang} No. ${p.no_rumah}` : p.nama_wilayah;
  const inisial = p.nama
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <PenampungKabar>
      {contoh && <BilahContoh {...contoh} peran={p.peran} jam={`${hariTanggal(p.hariIni)} | ${jamIndo(p.sekarang)}`} ruang={p.wilayah_id} asal={asal} />}
      <div className="flex min-h-dvh bg-[#f4f6fa]">

import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Timbangan } from '@/komponen/pengepul/Timbangan';
import { bahanTimbang } from '@/lib/data/pengepul';
import { uuidSah } from '@/lib/data/umum';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Timbang' };

export default async function Timbang({ params }: { params: Promise<{ id: string; warga: string }> }) {
  const { id, warga } = await params;
  const p = await wajib('pengepul');
  const b = uuidSah(id) && uuidSah(warga) ? await bahanTimbang(p, id, warga) : null;
  if (!b) notFound();
  if (bacaStatus(b.kunjungan, p.sekarang) !== 'tiba') redirect(`/pengepul/gang/${id}`);
  const berikut = b.rumah.find((r) => r.kantong && !r.setoran_id && r.id !== warga) ?? null;
  return (
    <Timbangan kunjungan={id} warga={warga} nama={b.rumahIni.nama} noRumah={b.rumahIni.no_rumah} gang={b.kunjungan.gang} kantong={b.rumahIni.kantong}
      harga={b.harga.map((h) => ({ id: h.id, nama: h.nama, ikon: h.ikon, perKg: h.per_kg! }))} dugaan={b.dugaan} lama={b.lama}
      berikut={berikut && { id: berikut.id, no: berikut.no_rumah, nama: berikut.nama }} />
  );
}

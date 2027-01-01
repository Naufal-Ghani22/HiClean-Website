import type { Metadata } from 'next';
import { FormDaftar } from '@/komponen/FormDaftar';
import { cekKode } from '@/lib/aksi/masuk';

export const metadata: Metadata = { title: 'Daftar warga' };

export default async function Daftar({ searchParams }: { searchParams: Promise<{ kode?: string | string[] }> }) {
  const { kode } = await searchParams;
  const awal = typeof kode === 'string' ? kode.slice(0, 24) : '';
  return <FormDaftar kodeAwal={awal} gangAwal={awal ? await cekKode(awal) : null} />;
}

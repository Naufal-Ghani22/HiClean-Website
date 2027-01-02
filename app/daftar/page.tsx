import type { Metadata } from 'next';
import { FormDaftar } from '@/komponen/FormDaftar';
import { cekKode } from '@/lib/aksi/masuk';

export const metadata: Metadata = { title: 'Daftar warga' };

export default async function Daftar({ searchParams }: { searchParams: Promise<{ kode?: string | string[]; rumah?: string | string[] }> }) {
  const { kode, rumah } = await searchParams;
  const awal = typeof kode === 'string' ? kode.slice(0, 24) : '';
  const no = typeof rumah === 'string' && /^\d{1,2}$/.test(rumah) ? rumah : '';
  return <FormDaftar kodeAwal={awal} rumahAwal={no} gangAwal={awal ? await cekKode(awal) : null} />;
}

import type { Metadata } from 'next';
import { PilihPeran } from '@/komponen/PilihPeran';
import { ikutRuang } from '@/lib/aksi/contoh';

export const metadata: Metadata = { title: 'Gabung ruang contoh', robots: { index: false } };

export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  async function ikut(form: FormData) {
    'use server';
    await ikutRuang(id, String(form.get('peran')));
  }
  return <PilihPeran aksi={ikut} judul="Perangkat ini jadi siapa?" keterangan="Kamu masuk ke ruang contoh yang sama. Pilih peran yang berbeda supaya kelihatan kedua sisinya." />;
}

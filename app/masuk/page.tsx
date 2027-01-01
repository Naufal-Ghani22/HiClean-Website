import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FormMasuk } from '@/komponen/FormMasuk';
import { GambaranGang } from '@/komponen/GambaranGang';
import { PanelPublik } from '@/komponen/PanelPublik';
import { tombol } from '@/komponen/dasar/gaya';
import { BERANDA, pengguna } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Masuk' };

export default async function Masuk() {
  const p = await pengguna();
  if (p) redirect(BERANDA[p.peran]);
  return (
    <PanelPublik judul="Masuk ke gangmu" sisi={<GambaranGang nama="Gang Melati" utama="Pengepul datang tiap minggu, berapa pun isinya" />}>
      <FormMasuk />
      <div className="mt-8 grid gap-3 border-t border-garis pt-6">
        <p className="text-[17px]">Warga baru? <Link href="/daftar" className="font-bold text-hutan underline underline-offset-4">Daftar dengan kode gang</Link></p>
        <p className="text-[17px]">Pengurus RT? <Link href="/daftar/rt" className="font-bold text-hutan underline underline-offset-4">Daftarkan RT-mu</Link></p>
        <Link href="/coba" className={tombol('lembut', 'besar', 'mt-3')}>Coba tanpa daftar</Link>
      </div>
    </PanelPublik>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { FormMasuk } from '@/komponen/FormMasuk';
import { GambaranGang } from '@/komponen/GambaranGang';
import { PanelPublik } from '@/komponen/PanelPublik';

export const metadata: Metadata = { title: 'Masuk' };

export default function Masuk() {
  return (
    <PanelPublik judul="Masuk" sisi={<GambaranGang nama="Gang Melati" utama="Rabu, 07.00. Seperti minggu lalu." />}>
      <FormMasuk />
      <p className="mt-7 text-abu">Belum punya akun? <Link href="/daftar" className="font-bold text-hutan hover:underline">Daftar warga</Link> atau <Link href="/daftar/rt" className="font-bold text-hutan hover:underline">daftarkan RT</Link></p>
    </PanelPublik>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { FormDaftarRt } from '@/komponen/FormDaftarRt';
import { GambaranGang } from '@/komponen/GambaranGang';
import { PanelPublik } from '@/komponen/PanelPublik';

export const metadata: Metadata = { title: 'Daftarkan RT' };

export default function DaftarRt() {
  return (
    <PanelPublik judul="Daftarkan RT" keterangan="Setelah ini kamu tinggal menambah gang, pengepul, dan hari jemputnya." sisi={<GambaranGang nama="Gang pertamamu" utama="Satu gang, satu hari jemput yang tetap." />}>
      <FormDaftarRt />
      <p className="mt-7 text-abu">Kamu warga? <Link href="/daftar" className="font-bold text-hutan hover:underline">Daftar dengan kode gang</Link></p>
    </PanelPublik>
  );
}

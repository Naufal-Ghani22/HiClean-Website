import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { FormDaftarRt } from '@/komponen/FormDaftarRt';
import { GambaranGang } from '@/komponen/GambaranGang';
import { PanelPublik } from '@/komponen/PanelPublik';
import { BERANDA, pengguna } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Daftarkan RT' };

export default async function DaftarRt() {
  const p = await pengguna();
  if (p) redirect(BERANDA[p.peran]);
  return (
    <PanelPublik judul="Daftarkan RT-mu" keterangan="Diisi satu kali oleh pengurus. Setelah ini kamu menambah gang, pengepul, dan hari jemputnya."
      sisi={<GambaranGang nama="Gang pertamamu" utama="Satu hari tetap untuk setiap gang" rinci="Warga cukup mengingat satu hari. Pengepul cukup mengikuti satu rute." />}>
      <FormDaftarRt />
    </PanelPublik>
  );
}

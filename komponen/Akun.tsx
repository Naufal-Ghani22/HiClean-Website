'use client';
import { SignOut } from '@phosphor-icons/react';
import { useActionState } from 'react';
import { gantiSandi, ubahNama } from '@/lib/aksi/akun';
import { keluar } from '@/lib/aksi/masuk';
import { KARTU, tombol } from './dasar/gaya';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';

export function PengaturanAkun({ nama, contoh }: { nama: string; contoh: boolean }) {
  const [hasilNama, kirimNama] = useActionState(ubahNama, null);
  const [hasilSandi, kirimSandi] = useActionState(gantiSandi, null);
  return (
    <div className="grid max-w-[560px] gap-5">
      {contoh ? (
        <p className={`${KARTU} p-6 text-abu`}>Akun di ruang contoh tidak punya kata sandi dan namanya tetap. Di akun sungguhan, keduanya diatur di halaman ini.</p>
      ) : (
        <>
          <form action={kirimNama} className={`${KARTU} grid gap-4 p-6`}>
            <Isian label="Nama panggilan" name="nama" defaultValue={nama} hasil={hasilNama} autoComplete="name" required />
            <TombolKirim>Simpan nama</TombolKirim>
            {hasilNama?.ok && <p role="status" className="font-semibold text-hutan">{hasilNama.pesan}</p>}
          </form>
          <form action={kirimSandi} className={`${KARTU} grid gap-4 p-6`}>
            <Isian label="Kata sandi sekarang" name="lama" type="password" autoComplete="current-password" hasil={hasilSandi} required />
            <Isian label="Kata sandi baru" name="baru" type="password" autoComplete="new-password" bantu="Minimal 8 karakter" hasil={hasilSandi} required />
            <PesanGagal hasil={hasilSandi} kolom={['lama', 'baru']} />
            <TombolKirim>Ganti kata sandi</TombolKirim>
            {hasilSandi?.ok && <p role="status" className="font-semibold text-hutan">{hasilSandi.pesan}</p>}
          </form>
        </>
      )}
      <form action={keluar}><button className={tombol('bahaya', 'besar', 'w-full')}><SignOut weight="bold" size={20} /> Keluar</button></form>
    </div>
  );
}

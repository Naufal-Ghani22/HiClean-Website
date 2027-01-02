'use client';
import { SignOut } from '@phosphor-icons/react';
import { useActionState, useEffect, useState } from 'react';
import { gantiSandi, ubahProfil } from '@/lib/aksi/akun';
import { keluar } from '@/lib/aksi/masuk';
import { KARTU, tombol } from './dasar/gaya';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';
import { useKabar } from './dasar/Kabar';
import { KUNCI_HURUF } from './TerapkanPreferensi';

export function PengaturanAkun({ nama, contoh, patokan }: { nama: string; contoh: boolean; patokan?: string }) {
  const [profil, kirimProfil] = useActionState(ubahProfil, null);
  const [sandi, kirimSandi] = useActionState(gantiSandi, null);
  const [besar, setBesar] = useState(false);
  const kabari = useKabar();
  useEffect(() => { setBesar(document.documentElement.classList.contains('huruf-besar')); }, []);
  useEffect(() => { if (profil?.ok) kabari(profil.pesan ?? 'Tersimpan'); }, [profil]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sandi?.ok) kabari(sandi.pesan ?? 'Sandi diganti'); }, [sandi]); // eslint-disable-line react-hooks/exhaustive-deps
  const atur = (ya: boolean) => {
    setBesar(ya);
    document.documentElement.classList.toggle('huruf-besar', ya);
    try { localStorage.setItem(KUNCI_HURUF, ya ? 'besar' : 'biasa'); } catch { /* penyimpanan dimatikan, tetap berlaku sampai ditutup */ }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
      {(patokan !== undefined || !contoh) && (
        <form action={kirimProfil} className={`${KARTU} grid gap-5 p-6 sm:p-7`}>
          <h2 className="text-[21px]">{patokan === undefined ? 'Nama' : 'Rumahmu'}</h2>
          {contoh ? <input type="hidden" name="nama" value={nama} /> : <Isian label="Nama panggilan" name="nama" defaultValue={nama} hasil={profil} required />}
          {patokan !== undefined && <Isian label="Patokan rumah" name="patokan" defaultValue={patokan} maxLength={80} placeholder="Pagar hijau, sebelah pos ronda" bantu="Hanya terlihat oleh petugas dan pengelola" hasil={profil} />}
          <PesanGagal hasil={profil} kolom={['nama', 'patokan']} />
          <TombolKirim>Simpan</TombolKirim>
        </form>
      )}
      <div className="grid gap-6">
        <section className={`${KARTU} p-6 sm:p-7`}>
          <h2 className="text-[21px]">Ukuran tulisan</h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {[[false, 'Biasa', 'text-[18px]'], [true, 'Besar', 'text-[24px]']].map(([ya, teks, ukuran]) => <button key={String(teks)} type="button" aria-pressed={besar === ya} onClick={() => atur(ya as boolean)} className={`min-h-[72px] rounded-sedang font-bold transition-colors ${ukuran} ${besar === ya ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'}`}>{teks}</button>)}
          </div>
        </section>
        {!contoh && (
          <form action={kirimSandi} className={`${KARTU} grid gap-5 p-6 sm:p-7`}>
            <h2 className="text-[21px]">Ganti kata sandi</h2>
            <Isian label="Sandi sekarang" name="lama" type="password" autoComplete="current-password" hasil={sandi} required />
            <Isian label="Sandi baru" name="baru" type="password" autoComplete="new-password" bantu="Minimal 8 karakter" hasil={sandi} required />
            <PesanGagal hasil={sandi} kolom={['lama', 'baru']} />
            <TombolKirim rupa="lembut">Ganti sandi</TombolKirim>
          </form>
        )}
        <form action={keluar}><button type="submit" className={tombol('polos', 'besar', 'w-full')}><SignOut weight="bold" size={20} /> Keluar</button></form>
      </div>
    </div>
  );
}

'use client';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { useActionState, useState } from 'react';
import { masuk } from '@/lib/aksi/masuk';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';

export function FormMasuk() {
  const [hasil, kirim] = useActionState(masuk, null);
  const [lihat, setLihat] = useState(false);
  const [akun, setAkun] = useState('');
  return (
    <form action={kirim} className="grid gap-4">
      <Isian label="Nama akun" name="nama_akun" autoComplete="username" autoCapitalize="none" spellCheck={false} hasil={hasil} required value={akun} onChange={(e) => setAkun(e.target.value)} />
      <div className="relative">
        <Isian label="Kata sandi" name="sandi" type={lihat ? 'text' : 'password'} autoComplete="current-password" hasil={hasil} required />
        <button type="button" onClick={() => setLihat((v) => !v)} aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute top-[31px] right-1 grid size-[52px] place-items-center rounded-sedang text-abu hover:text-tinta">{lihat ? <EyeSlash weight="fill" size={22} /> : <Eye weight="fill" size={22} />}</button>
      </div>
      <PesanGagal hasil={hasil} kolom={['nama_akun', 'sandi']} />
      <TombolKirim proses="Memeriksa">Masuk</TombolKirim>
      <p className="text-[15px] text-abu">Lupa kata sandi? Pengelola RT bisa membuatkan yang baru.</p>
    </form>
  );
}

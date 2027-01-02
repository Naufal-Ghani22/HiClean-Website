'use client';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { useActionState, useState } from 'react';
import { masuk } from '@/lib/aksi/masuk';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';

/** Akun juri sengaja terbuka. Isinya ruang contoh, bukan data orang sungguhan. */
const SANDI_JURI = 'hiclean2027';
const JURI = [['Warga', 'juri.warga'], ['Pengepul', 'juri.pengepul'], ['Pengelola', 'juri.pengelola']] as const;

export function FormMasuk() {
  const [hasil, kirim] = useActionState(masuk, null);
  const [lihat, setLihat] = useState(false);
  const [akun, setAkun] = useState('');
  const [sandi, setSandi] = useState('');
  return (
    <>
      <form action={kirim} className="grid gap-4">
        <Isian label="Nama akun" name="nama_akun" autoComplete="username" autoCapitalize="none" spellCheck={false} hasil={hasil} required value={akun} onChange={(e) => setAkun(e.target.value)} />
        <div className="relative">
          <Isian label="Kata sandi" name="sandi" type={lihat ? 'text' : 'password'} autoComplete="current-password" hasil={hasil} required value={sandi} onChange={(e) => setSandi(e.target.value)} />
          <button type="button" onClick={() => setLihat((v) => !v)} aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute top-[31px] right-1 grid size-[52px] place-items-center rounded-sedang text-abu hover:text-tinta">{lihat ? <EyeSlash weight="fill" size={22} /> : <Eye weight="fill" size={22} />}</button>
        </div>
        <PesanGagal hasil={hasil} kolom={['nama_akun', 'sandi']} />
        <TombolKirim proses="Memeriksa">Masuk</TombolKirim>
        <p className="text-abu">Lupa sandi? Minta pengelola RT membuatkan yang baru.</p>
      </form>
      <fieldset className="mt-7 rounded-sedang bg-latar p-4">
        <legend className="sr-only">Akun juri</legend>
        <p className="mb-3 font-bold">Juri bisa memakai akun contoh</p>
        <div className="grid grid-cols-3 gap-2">{JURI.map(([n, a]) => <button key={a} type="button" aria-pressed={akun === a} onClick={() => { setAkun(a); setSandi(SANDI_JURI); }} className={`min-h-11 rounded-kecil text-[15px] font-bold transition-colors ${akun === a ? 'bg-hutan text-white' : 'bg-white hover:bg-embun'}`}>{n}</button>)}</div>
      </fieldset>
    </>
  );
}

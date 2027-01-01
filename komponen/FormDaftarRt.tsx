'use client';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { daftarRt } from '@/lib/aksi/masuk';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';

export function FormDaftarRt() {
  const [hasil, kirim] = useActionState(daftarRt, null);
  const [isi, setIsi] = useState({ wilayah: '', kota: '', nama: '', nama_akun: '' });
  const ubah = (k: keyof typeof isi) => ({ value: isi[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setIsi((s) => ({ ...s, [k]: e.target.value })) });
  return (
    <>
      <form action={kirim} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[1.5fr_1fr] sm:gap-3">
          <Isian label="Nama wilayah" name="wilayah" placeholder="RT 04 RW 02 Ketintang" hasil={hasil} required {...ubah('wilayah')} />
          <Isian label="Kota" name="kota" placeholder="Surabaya" hasil={hasil} required {...ubah('kota')} />
        </div>
        <Isian label="Nama kamu" name="nama" autoComplete="nickname" placeholder="Bu Ningsih" hasil={hasil} required {...ubah('nama')} />
        <Isian label="Nama akun" name="nama_akun" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="rt04.ketintang" bantu="Dipakai untuk masuk" hasil={hasil} required {...ubah('nama_akun')} />
        <Isian label="Kata sandi" name="sandi" type="password" autoComplete="new-password" minLength={8} bantu="Minimal 8 karakter" hasil={hasil} required />
        <PesanGagal hasil={hasil} kolom={['wilayah', 'kota', 'nama', 'nama_akun', 'sandi']} />
        <TombolKirim proses="Mendaftarkan">Daftarkan RT</TombolKirim>
      </form>
      <p className="mt-6 text-[17px]">Kamu warga? <Link href="/daftar" className="font-bold text-hutan underline underline-offset-4">Daftar dengan kode gang</Link></p>
    </>
  );
}

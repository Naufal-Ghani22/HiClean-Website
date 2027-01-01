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
          <Isian label="Nama wilayah" name="wilayah" placeholder="Klaster Melati / RT 04" hasil={hasil} required {...ubah('wilayah')} />
          <Isian label="Kota / Kabupaten" name="kota" placeholder="Sidoarjo" hasil={hasil} required {...ubah('kota')} />
        </div>
        <Isian label="Nama pengelola" name="nama" autoComplete="name" placeholder="Budi Santoso" hasil={hasil} required {...ubah('nama')} />
        <Isian label="Nama akun" name="nama_akun" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="melati.wilayah" bantu="Dipakai untuk masuk" hasil={hasil} required {...ubah('nama_akun')} />
        <Isian label="Kata sandi" name="sandi" type="password" autoComplete="new-password" minLength={8} bantu="Minimal 8 karakter" hasil={hasil} required />
        <PesanGagal hasil={hasil} kolom={['wilayah', 'kota', 'nama', 'nama_akun', 'sandi']} />
        <TombolKirim proses="Mendaftarkan">Daftarkan Wilayah</TombolKirim>
      </form>
      <p className="mt-6 text-[15px] text-abu">
        Penghuni atau warga?{' '}
        <Link href="/daftar" className="font-semibold text-hutan transition-colors hover:text-rimba">
          Daftar akun warga
        </Link>
      </p>
    </>
  );
}

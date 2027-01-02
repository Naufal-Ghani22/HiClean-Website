'use client';
import { useActionState, useState } from 'react';
import { daftarRt } from '@/lib/aksi/masuk';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';

export function FormDaftarRt() {
  const [hasil, kirim] = useActionState(daftarRt, null);
  const [isi, setIsi] = useState({ wilayah: '', kota: '', nama: '', nama_akun: '' });
  const ubah = (k: keyof typeof isi) => ({ value: isi[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setIsi((s) => ({ ...s, [k]: e.target.value })) });
  return (
    <form action={kirim} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[1.5fr_1fr] sm:gap-3">
          <Isian label="Nama wilayah" name="wilayah" placeholder="RT 04 RW 02" hasil={hasil} required {...ubah('wilayah')} />
          <Isian label="Kota" name="kota" placeholder="Sidoarjo" hasil={hasil} required {...ubah('kota')} />
        </div>
        <Isian label="Nama panggilanmu" name="nama" autoComplete="name" placeholder="Bu Ningsih" hasil={hasil} required {...ubah('nama')} />
        <Isian label="Nama akun" name="nama_akun" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="bu.ningsih" bantu="Dipakai untuk masuk" hasil={hasil} required {...ubah('nama_akun')} />
        <Isian label="Kata sandi" name="sandi" type="password" autoComplete="new-password" minLength={8} bantu="Minimal 8 karakter" hasil={hasil} required />
        <PesanGagal hasil={hasil} kolom={['wilayah', 'kota', 'nama', 'nama_akun', 'sandi']} />
        <TombolKirim proses="Mendaftarkan">Daftarkan RT</TombolKirim>
    </form>
  );
}

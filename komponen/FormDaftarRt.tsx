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

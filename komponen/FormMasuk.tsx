'use client';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { useActionState, useState } from 'react';
import { masuk } from '@/lib/aksi/masuk';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';

const AKUN_DEMO = [
  { label: 'Warga', akun: 'juri.warga', sandi: 'hiclean2027' },
  { label: 'Mitra Pengumpul', akun: 'juri.pengepul', sandi: 'hiclean2027' },
  { label: 'Pengelola Wilayah', akun: 'juri.pengelola', sandi: 'hiclean2027' },
] as const;

export function FormMasuk() {
  const [hasil, kirim] = useActionState(masuk, null);
  const [lihat, setLihat] = useState(false);
  const [akun, setAkun] = useState('');
  const [sandi, setSandi] = useState('');

  const isiDemo = (namaAkun: string, kataSandi: string) => {
    setAkun(namaAkun);
    setSandi(kataSandi);
  };

  return (
    <div className="grid gap-5">
      <div className="rounded-[16px] border border-garis bg-[#f4f6fa] p-4">
        <p className="text-[12px] font-bold tracking-wider text-abu uppercase">Isi Cepat Akun Demo</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {AKUN_DEMO.map((d) => (
            <button
              key={d.akun}
              type="button"
              onClick={() => isiDemo(d.akun, d.sandi)}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                akun === d.akun
                  ? 'border-hutan bg-hutan text-white'
                  : 'border-garis bg-white text-tinta hover:bg-[#eef8f2] hover:text-hutan'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <form action={kirim} className="grid gap-4">

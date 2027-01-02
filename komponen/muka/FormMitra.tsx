'use client';
import { CheckCircle } from '@phosphor-icons/react';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { ajukanKerjaSama } from '@/lib/aksi/masuk';
import { ISIAN, KARTU, tombol } from '../dasar/gaya';
import { Isian, PesanGagal, TombolKirim } from '../dasar/Isian';

export type Segmen = 'kawasan' | 'pemda' | 'offtaker';
const SEGMEN: [Segmen, string][] = [['kawasan', 'Kawasan'], ['pemda', 'Pemda'], ['offtaker', 'Offtaker']];

export function FormMitra({ awal }: { awal: Segmen }) {
  const [hasil, kirim] = useActionState(ajukanKerjaSama, null);
  const [isi, setIsi] = useState({ nama: '', instansi: '', kontak: '' });
  const ubah = (k: keyof typeof isi) => ({ value: isi[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setIsi((s) => ({ ...s, [k]: e.target.value })) });
  if (hasil?.ok) {
    return (
      <div role="status" className={`${KARTU} p-8 sm:p-10`}>
        <CheckCircle weight="fill" size={52} className="animasi-cap text-daun" />
        <h2 className="mt-5 text-[30px]">Permintaanmu tersimpan</h2>
        <p className="mt-2 text-[17px] text-abu">Kami menghubungi {isi.nama} lewat {isi.kontak}. Sambil menunggu, kamu bisa melihat aplikasinya.</p>
        <Link href="/coba" className={tombol('utama', 'besar', 'mt-7')}>Buka ruang contoh</Link>
      </div>
    );
  }
  return (
    <form action={kirim} className={`${KARTU} grid gap-5 p-6 sm:p-9`}>
      <fieldset>
        <legend className="mb-1.5 font-bold">Kamu mewakili</legend>
        <div className="grid grid-cols-3 gap-2">{SEGMEN.map(([id, n]) => <label key={id} className="grid min-h-13 cursor-pointer place-items-center rounded-kecil bg-latar px-2 font-bold transition-colors hover:bg-embun has-checked:bg-hutan has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-daun"><input type="radio" name="segmen" value={id} defaultChecked={id === awal} className="sr-only" />{n}</label>)}</div>
      </fieldset>
      <Isian label="Nama" name="nama" autoComplete="name" hasil={hasil} required {...ubah('nama')} />
      <Isian label="Kawasan atau instansi" name="instansi" autoComplete="organization" hasil={hasil} required {...ubah('instansi')} />
      <Isian label="Nomor WA atau email" name="kontak" hasil={hasil} required {...ubah('kontak')} />
      <label className="block"><span className="mb-1.5 block font-bold">Kebutuhanmu <span className="font-medium text-abu">(boleh kosong)</span></span><textarea name="kebutuhan" rows={3} maxLength={400} placeholder="Ada 8 klaster dengan 600 rumah" className={`${ISIAN} py-3.5`} /></label>
      <PesanGagal hasil={hasil} kolom={['nama', 'instansi', 'kontak']} />
      <TombolKirim proses="Mengirim">Kirim permintaan</TombolKirim>
    </form>
  );
}

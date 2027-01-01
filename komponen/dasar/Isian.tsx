'use client';
import { useFormStatus } from 'react-dom';
import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import type { Hasil } from '@/lib/aksi/hasil';
import { ISIAN, tombol } from './gaya';

/** Kolom isian dengan label dan pesan salah yang terhubung untuk pembaca layar. */
export function Isian({ label, bantu, hasil, name, ...sisa }: { label: string; bantu?: string; hasil: Hasil | null; name: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const salah = hasil && !hasil.ok && hasil.salah === name ? hasil.pesan : null;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-bold">{label}</label>
      <input id={id} name={name} className={ISIAN} aria-invalid={salah ? true : undefined} aria-describedby={salah || bantu ? `${id}-k` : undefined} {...sisa} />
      {(salah || bantu) && <p id={`${id}-k`} className={`mt-1.5 text-[15px] ${salah ? 'font-semibold text-bata' : 'text-abu'}`}>{salah ?? bantu}</p>}
    </div>
  );
}

/** Pesan gagal yang tidak menunjuk kolom tertentu. */
export function PesanGagal({ hasil, kolom = [] }: { hasil: Hasil | null; kolom?: string[] }) {
  if (!hasil || hasil.ok || (hasil.salah && kolom.includes(hasil.salah))) return null;
  return <p role="alert" className="rounded-sedang bg-bata-muda px-4 py-3 font-semibold text-bata">{hasil.pesan}</p>;
}

export function TombolKirim({ children, rupa = 'utama', proses = 'Menyimpan', className = 'w-full' }: { children: ReactNode; rupa?: Parameters<typeof tombol>[0]; proses?: string; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={tombol(rupa, 'besar', className)}>{pending ? proses : children}</button>;
}

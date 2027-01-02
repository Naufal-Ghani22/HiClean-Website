'use client';
import { useState } from 'react';
import { ISIAN, tombol } from './gaya';

/** Alasan yang sering dipakai tinggal diketuk. Yang lain ditulis sendiri. */
export function PilihAlasan({ pilihan, kirim, jalan, teks, label }: { pilihan: string[]; kirim: (alasan: string) => void; jalan: boolean; teks: string; label: string }) {
  const [isi, setIsi] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (isi.trim()) kirim(isi.trim()); }}>
      <div className="grid grid-cols-2 gap-2">
        {pilihan.map((a) => (
          <button key={a} type="button" aria-pressed={isi === a} onClick={() => setIsi(a)} className={`min-h-14 rounded-sedang px-4 text-left leading-tight font-bold transition-[background-color,color,transform] duration-150 active:scale-[0.975] ${isi === a ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'}`}>{a}</button>
        ))}
      </div>
      <label className="mt-4 block"><span className="mb-1.5 block font-bold">{label}</span><input value={isi} onChange={(e) => setIsi(e.target.value)} maxLength={80} className={ISIAN} /></label>
      <button type="submit" disabled={jalan || !isi.trim()} className={tombol('utama', 'besar', 'mt-5 w-full')}>{jalan ? 'Mengirim' : teks}</button>
    </form>
  );
}

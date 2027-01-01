'use client';
import { Receipt, Truck, UsersThree } from '@phosphor-icons/react';
import { useFormStatus } from 'react-dom';

const IKON = { warga: Receipt, pengepul: Truck, pengelola: UsersThree };

export function TombolPeran({ peran, nama, sebagai, isi }: { peran: string; nama: string; sebagai: string; isi: string }) {
  const { pending, data } = useFormStatus();
  const Ikon = IKON[peran as keyof typeof IKON];
  const ini = pending && data?.get('peran') === peran;
  return (
    <button name="peran" value={peran} disabled={pending} className="group flex items-center gap-4 rounded-besar bg-white p-5 text-left transition-colors hover:bg-hutan hover:text-white disabled:opacity-60 md:flex-col md:items-start md:p-7">
      <span className="grid size-14 shrink-0 place-items-center rounded-sedang bg-embun text-hutan transition-colors group-hover:bg-rimba group-hover:text-pucuk md:mb-8"><Ikon weight="fill" size={30} /></span>
      <span>
        <b className="font-rambu block text-[23px] leading-tight font-extrabold">{ini ? 'Menyiapkan ruang' : sebagai}</b>
        <span className="mt-1 block text-abu group-hover:text-white/80">{nama}. {isi}</span>
      </span>
    </button>
  );
}

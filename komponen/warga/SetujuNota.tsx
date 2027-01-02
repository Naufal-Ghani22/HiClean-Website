'use client';
import { CheckCircle } from '@phosphor-icons/react';
import { useState } from 'react';
import { useKabar } from '../dasar/Kabar';

export function SetujuNota({ setoranId }: { setoranId: string }) {
  const [setuju, setSetuju] = useState(false);
  const kabari = useKabar();

  return (
    <div className="mb-4 rounded-[16px] border border-[#bbf7d0] bg-[#eef8f2] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[14px] font-bold text-tinta">Konfirmasi Rincian Nota</p>
          <p className="text-[12px] text-abu">Jika berat, harga, dan total uang sudah sesuai, tekan Setuju.</p>
        </div>
        <button
          type="button"
          disabled={setuju}
          onClick={() => {
            setSetuju(true);
            kabari(`Nota ${setoranId.slice(0, 6)} disetujui dan tersimpan rapi.`, true);
          }}
          className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-colors ${
            setuju ? 'bg-white text-[#168f4d]' : 'bg-[#168f4d] text-white hover:bg-rimba'
          }`}
        >
          <CheckCircle weight="fill" size={17} />
          <span>{setuju ? 'Nota Disetujui' : 'Setuju'}</span>
        </button>
      </div>
    </div>
  );
}

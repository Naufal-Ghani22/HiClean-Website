'use client';
import { CheckCircle } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';

type Mode = 'tunai' | 'saldo';

export function PreferensiSaldo({ akumulasiRp }: { akumulasiRp: number }) {
  const [mode, setMode] = useState<Mode>('tunai');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('ecova_preferensi_saldo');
      if (saved === 'tunai' || saved === 'saldo') setMode(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  function pilih(baru: Mode) {
    setMode(baru);
    try {
      window.localStorage.setItem('ecova_preferensi_saldo', baru);
    } catch {
      // ignore storage errors
    }
  }

  return (
    <section className="rounded-[16px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-sans text-[15px] font-semibold text-tinta">Opsi Pencairan Hasil</h2>
        <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-semibold text-hutan">
          {mode === 'saldo' ? 'Potong Iuran / Saldo' : 'Tunai Langsung'}
        </span>
      </div>
      <p className="mt-1 text-[12px] text-abu">
        Pilih cara menerima hasil penimbangan agar tercatat rapi di ekosistem wilayah.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => pilih('tunai')}
          className={`flex items-center justify-between rounded-[10px] border px-3 py-2.5 text-left text-[12px] font-semibold transition-colors ${
            mode === 'tunai'
              ? 'border-hutan bg-[#eef8f2] text-hutan'
              : 'border-garis bg-[#fafcfd] text-tinta hover:bg-[#f4f6fa]'
          }`}
        >
          <span>Tunai di Rumah</span>
          {mode === 'tunai' && <CheckCircle weight="fill" size={16} />}
        </button>

        <button
          type="button"
          onClick={() => pilih('saldo')}
          className={`flex items-center justify-between rounded-[10px] border px-3 py-2.5 text-left text-[12px] font-semibold transition-colors ${
            mode === 'saldo'
              ? 'border-hutan bg-[#eef8f2] text-hutan'
              : 'border-garis bg-[#fafcfd] text-tinta hover:bg-[#f4f6fa]'
          }`}
        >
          <span>Saldo / Iuran RT</span>
          {mode === 'saldo' && <CheckCircle weight="fill" size={16} />}
        </button>
      </div>

      {mode === 'saldo' && (
        <p className="mt-3 rounded-[10px] bg-[#fafcfd] px-3 py-2 text-[12px] text-abu">
          Simulasi akumulasi saldo siap potong iuran lingkungan: <b className="text-tinta">Rp{akumulasiRp.toLocaleString('id-ID')}</b>
        </p>
      )}
    </section>
  );
}

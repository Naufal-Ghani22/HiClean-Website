'use client';
import { useState } from 'react';
import { useKabar } from '../dasar/Kabar';

const HADIAH = [
  { id: 'ipl', nama: 'Potong Iuran Kebersihan Rp10.000', poin: 100 },
  { id: 'sembako', nama: 'Voucher Paket Sembako RT', poin: 250 },
  { id: 'bibit', nama: 'Donasi 1 Bibit Pohon Wilayah', poin: 50 },
] as const;

export function DompetPoin({ totalKg }: { totalKg: number }) {
  const poinAwal = Math.max(60, Math.round(totalKg * 15));
  const [terpakai, setTerpakai] = useState(0);
  const [ditukar, setDitukar] = useState<string[]>([]);
  const kabari = useKabar();
  const sisaPoin = Math.max(0, poinAwal - terpakai);

  function tukar(id: string, nama: string, biaya: number) {
    if (sisaPoin < biaya) {
      kabari('Poin hijau belum mencukupi untuk penukaran ini.', false);
      return;
    }
    setTerpakai((p) => p + biaya);
    setDitukar((d) => [...d, id]);
    kabari(`Berhasil menukar ${biaya} EcoPoints untuk ${nama}.`, true);
  }

  return (
    <section className="rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[12px] font-bold text-[#168f4d] uppercase">EcoPoints Warga</p>
          <p className="mt-1 text-[24px] font-bold tracking-tight text-tinta">{sisaPoin} Poin</p>
        </div>
        <img
          src="/gambar/warga-ilustrasi-saldo.jpg"
          alt="Dompet EcoPoints Warga"
          className="size-14 shrink-0 rounded-[14px] border border-[#e5e9f0] object-cover"
        />
      </div>

      <ul className="mt-5 grid gap-2.5">
        {HADIAH.map((h) => {
          const sudah = ditukar.includes(h.id);
          return (
            <li
              key={h.id}
              className="flex items-center justify-between gap-3 rounded-[12px] border border-garis bg-[#fafcfd] px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-tinta">{h.nama}</p>
                <p className="mt-0.5 text-[11px] text-abu">{h.poin} poin</p>
              </div>
              <button
                type="button"
                disabled={sudah}
                onClick={() => tukar(h.id, h.nama, h.poin)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
                  sudah
                    ? 'bg-[#eef8f2] text-[#168f4d]'
                    : 'bg-[#168f4d] text-white hover:bg-rimba'
                }`}
              >
                {sudah ? 'Ditukar' : 'Tukar'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

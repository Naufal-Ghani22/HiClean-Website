'use client';
import { X } from '@phosphor-icons/react';
import { useState } from 'react';
import { angka, rupiah } from '@/lib/angka';
import type { MingguRekap } from '@/lib/data/rt';
import { tanggalPendek } from '@/lib/waktu';

const TINGGI = 220;
/** Ruang untuk angka di atas batang tertinggi, dan untuk tanggal di bawahnya. */
const ATAS = 30;
const BAWAH = 44;

/** Satu seri, satu warna. Minggu yang ada ketidakhadirannya diberi ikon dan keterangan, tidak hanya warna. */
export function GrafikMinggu({ minggu }: { minggu: MingguRekap[] }) {
  const [pilih, setPilih] = useState(minggu.length - 1);
  const puncak = Math.max(...minggu.map((m) => m.berat), 1);
  const atas = Math.ceil(puncak / 20) * 20;
  const m = minggu[pilih] ?? minggu[0]!;
  const absen = (x: MingguRekap) => x.kunjungan - x.datang;
  return (
    <div className="mt-2">
      <p className="min-h-[52px] text-abu" aria-live="polite">
        <b className="text-tinta">Minggu {tanggalPendek(m.senin)}:</b> {angka(m.berat)} kg dari {m.rumah} rumah, {rupiah(m.rupiah)}.{absen(m) > 0 && <b className="text-bata"> {absen(m)} gang tidak didatangi.</b>}
      </p>
      <div className="relative mt-4" style={{ height: ATAS + TINGGI + BAWAH }}>
        {[1, 0.5].map((f) => <div key={f} aria-hidden="true" className="absolute inset-x-0 border-t border-garis" style={{ top: ATAS + TINGGI * (1 - f) }}><span className="absolute -top-2.5 left-0 bg-white pr-2 text-[13px] font-semibold text-abu">{atas * f}</span></div>)}
        <ul className="absolute inset-0 flex items-end gap-1.5 pl-9 sm:gap-3">
          {minggu.map((x, i) => {
            const ini = i === pilih;
            return (
              <li key={x.senin} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                <button type="button" onMouseEnter={() => setPilih(i)} onFocus={() => setPilih(i)} onClick={() => setPilih(i)} className="group flex h-full w-full flex-col items-center justify-end rounded-[8px]">
                  <span className="sr-only">Minggu {tanggalPendek(x.senin)}, {angka(x.berat)} kg</span>
                  {absen(x) > 0 && <span aria-hidden="true" className="mb-1.5 grid size-5.5 place-items-center rounded-full bg-bata text-white"><X weight="bold" size={12} /></span>}
                  <b aria-hidden="true" className={`angka mb-1 text-[16px] sm:text-[18px] ${ini ? '' : 'text-abu max-sm:invisible'}`}>{angka(Math.round(x.berat))}</b>
                  <span className={`block w-full max-w-[64px] rounded-t-[5px] transition-colors ${ini ? 'bg-hutan' : 'bg-[#8fcfaa] group-hover:bg-daun'}`} style={{ height: Math.max((x.berat / atas) * TINGGI, 3) }} />
                  <span aria-hidden="true" className={`mt-2 block h-9 text-[12px] leading-tight sm:text-[14px] ${ini ? 'font-bold' : 'text-abu'}`}>{tanggalPendek(x.senin)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <details className="mt-3">
        <summary className="inline-flex min-h-11 items-center font-bold text-hutan hover:underline">Lihat sebagai tabel</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead className="text-abu"><tr>{['Minggu', 'Berat', 'Rumah', 'Dibayarkan', 'Kedatangan'].map((t) => <th key={t} className="py-2 pr-4 font-semibold">{t}</th>)}</tr></thead>
            <tbody>{minggu.map((x) => <tr key={x.senin} className="border-t border-garis"><td className="py-2.5 pr-4 font-bold">{tanggalPendek(x.senin)}</td><td className="pr-4">{angka(x.berat)} kg</td><td className="pr-4">{x.rumah}</td><td className="pr-4">{rupiah(x.rupiah)}</td><td>{x.datang} dari {x.kunjungan} gang</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

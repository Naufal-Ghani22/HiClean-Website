'use client';
import { CaretLeft, CaretRight, Receipt } from '@phosphor-icons/react';
import { useState } from 'react';
import { rupiah } from '@/lib/angka';
import { Lembar } from '../dasar/Lembar';

export interface ItemNotaRekap {
  id: string;
  no_rumah: number;
  nama: string;
  gang: string;
  total: number;
}

const PER_HALAMAN = 5;

export function DaftarNotaRekap({
  nota,
  tanggalTeks,
}: {
  nota: ItemNotaRekap[];
  tanggalTeks: string;
}) {
  const [halaman, setHalaman] = useState(0);
  const [bukaSemua, setBukaSemua] = useState(false);
  const [sorotId, setSorotId] = useState<string | null>(null);

  const totalHalaman = Math.max(1, Math.ceil(nota.length / PER_HALAMAN));
  const amanHalaman = Math.min(halaman, totalHalaman - 1);
  const tampil = nota.slice(amanHalaman * PER_HALAMAN, amanHalaman * PER_HALAMAN + PER_HALAMAN);
  const totalKas = nota.reduce((a, n) => a + n.total, 0);

  return (
    <section className="flex flex-col justify-between rounded-[18px] border border-[#e5e9f0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div>
        <div className="mb-3.5 flex items-center justify-between gap-3 border-b border-garis pb-3">
          <div className="min-w-0">
            <h2 className="font-sans text-[15px] font-bold text-tinta">Daftar Nota Tersimpan</h2>
            <p className="mt-0.5 truncate text-[12px] text-abu">
              {tanggalTeks} · Halaman {amanHalaman + 1} dari {totalHalaman}
            </p>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#eef8f2] px-3 py-1 text-[11px] font-bold text-[#168f4d]">
            {nota.length} nota
          </span>
        </div>

        <ul className="grid gap-2.5">
          {tampil.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  setSorotId(n.id);
                  setBukaSemua(true);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-[#e5e9f0] bg-[#fafcfd] px-4 py-3 text-left text-[13px] transition-colors hover:border-[#168f4d]/40 hover:bg-[#eef8f2]/60"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-tinta">
                    No. {n.no_rumah}, {n.nama}
                  </p>
                  <p className="text-[12px] text-abu">{n.gang}</p>
                </div>
                <b className="shrink-0 text-[15px] font-bold text-[#168f4d]">{rupiah(n.total)}</b>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-3.5">
        <button
          type="button"
          onClick={() => {
            setSorotId(null);
            setBukaSemua(true);
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#bbf7d0] bg-[#eef8f2] px-3.5 text-[12px] font-bold text-[#168f4d] transition hover:bg-[#168f4d] hover:text-white"
        >
          <Receipt weight="fill" size={14} />
          <span>Lihat Semua Penjual</span>
        </button>

        {totalHalaman > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              disabled={amanHalaman === 0}
              onClick={() => setHalaman((h) => Math.max(0, h - 1))}
              className="grid size-9 place-items-center rounded-[10px] border border-garis bg-[#fafcfd] text-tinta transition hover:bg-[#eef8f2] disabled:opacity-40"
            >
              <CaretLeft weight="bold" size={15} />
            </button>
            <span className="min-w-[44px] text-center text-[12px] font-bold text-tinta">
              {amanHalaman + 1} / {totalHalaman}
            </span>
            <button
              type="button"
              aria-label="Halaman berikutnya"
              disabled={amanHalaman >= totalHalaman - 1}
              onClick={() => setHalaman((h) => Math.min(totalHalaman - 1, h + 1))}
              className="grid size-9 place-items-center rounded-[10px] border border-garis bg-[#fafcfd] text-tinta transition hover:bg-[#eef8f2] disabled:opacity-40"
            >
              <CaretRight weight="bold" size={15} />
            </button>
          </div>
        )}
      </div>

      <Lembar
        buka={bukaSemua}
        tutup={() => setBukaSemua(false)}
        judul={`Rekap Penjual · ${tanggalTeks}`}
      >
        <div className="mb-3 flex items-center justify-between rounded-[12px] border border-[#bbf7d0] bg-[#eef8f2] px-4 py-2.5 text-[13px]">
          <span className="font-semibold text-[#0f5c42]">{nota.length} warga tercatat</span>
          <span className="font-extrabold text-[#168f4d]">{rupiah(totalKas)}</span>
        </div>
        <ul className="grid max-h-[52vh] gap-2 overflow-y-auto pr-1">
          {nota.map((n) => (
            <li
              key={n.id}
              className={`flex items-center justify-between gap-3 rounded-[12px] border px-4 py-3 text-[13px] ${
                sorotId === n.id
                  ? 'border-[#168f4d] bg-[#eef8f2]'
                  : 'border-garis bg-[#fafcfd]'
              }`}
            >
              <div className="min-w-0">
                <p className="truncate font-bold text-tinta">
                  No. {n.no_rumah}, {n.nama}
                </p>
                <p className="text-[12px] text-abu">{n.gang}</p>
              </div>
              <b className="shrink-0 font-bold text-[#168f4d]">{rupiah(n.total)}</b>
            </li>
          ))}
        </ul>
      </Lembar>
    </section>
  );
}

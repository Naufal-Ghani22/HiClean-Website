'use client';
import { Minus, Plus, ShoppingBagOpen } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { rupiah } from '@/lib/angka';
import type { Harga } from '@/lib/data/umum';
import { useKabar } from '../dasar/Kabar';

const KATEGORI = [
  { id: 'semua', label: 'Semua' },
  { id: 'kertas', label: 'Kardus & Kertas' },
  { id: 'plastik', label: 'Plastik' },
  { id: 'logam', label: 'Logam' },
] as const;

function masukKategori(nama: string, kat: string): boolean {
  if (kat === 'semua') return true;
  const n = nama.toLowerCase();
  if (kat === 'kertas') return n.includes('kardus') || n.includes('kertas') || n.includes('koran');
  if (kat === 'plastik') return n.includes('botol') || n.includes('plastik') || n.includes('gelas');
  return !n.includes('kardus') && !n.includes('kertas') && !n.includes('koran') && !n.includes('botol') && !n.includes('plastik');
}

function fotoMaterial(ikon: string, nama: string): string {
  const n = nama.toLowerCase();
  if (ikon === 'kardus' || n.includes('kardus')) return '/gambar/mat-kardus.jpg';
  if (ikon === 'botol' || n.includes('botol') || n.includes('plastik')) return '/gambar/mat-botol.jpg';
  if (ikon === 'besi' || n.includes('besi')) return '/gambar/mat-besi.jpg';
  if (ikon === 'kertas' || n.includes('kertas')) return '/gambar/mat-kertas.jpg';
  if (ikon === 'kaleng' || n.includes('aluminium') || n.includes('kaleng')) return '/gambar/mat-aluminium.jpg';
  return '/gambar/mat-kardus.jpg';
}

export function KatalogMaterial({ harga }: { harga: Harga[] }) {
  const [kat, setKat] = useState<string>('semua');
  const [estimasi, setEstimasi] = useState<Record<string, number>>({});
  const kabari = useKabar();

  const tersaring = useMemo(
    () => harga.filter((h) => masukKategori(h.nama, kat)),
    [harga, kat],
  );

  const itemAktif = Object.values(estimasi).filter((v) => v > 0).length;
  const totalKg = Object.values(estimasi).reduce((a, b) => a + b, 0);
  const totalRp = harga.reduce((a, h) => a + (estimasi[h.id] ?? 0) * (h.per_kg ?? 0), 0);

  function ubah(id: string, delta: number, nama: string) {
    setEstimasi((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (delta > 0 && (prev[id] ?? 0) === 0) {
        kabari(`${nama} ditambahkan ke simulasi jemput.`, true);
      }
      return { ...prev, [id]: next };
    });
  }

  return (
    <section id="tarif-material" className="scroll-mt-6 rounded-[20px] border border-[#e5e9f0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-garis pb-5">
        <div>
          <h2 className="font-sans text-[19px] font-bold text-tinta">Material &amp; Harga Hari Ini</h2>
          <p className="mt-1 text-[13px] text-abu">
            Pilih material untuk menghitung perkiraan uang tunai sebelum petugas datang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {KATEGORI.map((c) => {
            const aktif = kat === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setKat(c.id)}
                className={`rounded-full px-4 py-1.5 text-[12px] font-semibold transition-colors ${
                  aktif
                    ? 'bg-[#168f4d] text-white'
                    : 'border border-[#e2e8f0] bg-white text-abu hover:bg-[#f4f6fa] hover:text-tinta'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gojek-Style Spacious Material Grid */}
      {tersaring.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tersaring.map((h) => {
            const qty = estimasi[h.id] ?? 0;
            return (
              <article
                key={h.id}
                className="flex flex-col justify-between rounded-[18px] border border-[#e5e9f0] bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(16,24,40,0.14)]"
              >
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[12px] bg-white p-2">
                  <img
                    src={fotoMaterial(h.ikon, h.nama)}
                    alt={h.nama}
                    className="size-full object-contain"
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-bold text-[#168f4d]">
                    {rupiah(h.per_kg!)}/kg
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#f1f5f9] pt-3.5">
                  <div className="min-w-0">
                    <h3 className="truncate font-sans text-[15px] font-bold text-tinta">{h.nama}</h3>
                    <p className="mt-0.5 text-[12px] text-abu">Harga per 1 kg</p>
                  </div>

                  {qty > 0 ? (
                    <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#168f4d]/30 bg-[#eef8f2] p-1">
                      <button
                        type="button"
                        aria-label={`Kurangi ${h.nama}`}
                        onClick={() => ubah(h.id, -1, h.nama)}
                        className="grid size-7 place-items-center rounded-full bg-white text-[#168f4d]"
                      >
                        <Minus weight="bold" size={12} />
                      </button>
                      <span className="min-w-[28px] text-center text-[12px] font-bold text-[#168f4d]">{qty} kg</span>
                      <button
                        type="button"
                        aria-label={`Tambah ${h.nama}`}
                        onClick={() => ubah(h.id, 1, h.nama)}
                        className="grid size-7 place-items-center rounded-full bg-[#168f4d] text-white"
                      >
                        <Plus weight="bold" size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => ubah(h.id, 1, h.nama)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#168f4d] px-3.5 text-[12px] font-bold text-white transition-colors hover:bg-rimba"
                    >
                      <Plus weight="bold" size={13} />
                      <span>Tambah</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="py-10 text-center text-[13px] text-abu">Belum ada material pada kategori ini.</p>
      )}

      {/* Gojek-Style Green Floating Estimate Bar */}
      {totalKg > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[#168f4d] px-5 py-3.5 text-white shadow-[0_10px_24px_-10px_rgba(22,143,77,0.55)]">
          <div className="flex items-center gap-2.5 text-[13px] font-semibold">
            <ShoppingBagOpen weight="fill" size={20} />
            <span>
              {itemAktif} Material · {totalKg} kg estimasi
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[16px] font-bold">{rupiah(totalRp)}</span>
            <button
              type="button"
              onClick={() => setEstimasi({})}
              className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold hover:bg-white/30"
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

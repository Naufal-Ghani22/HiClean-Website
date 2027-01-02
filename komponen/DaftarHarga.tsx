'use client';
import { PencilSimple } from '@phosphor-icons/react';
import { useState, useTransition } from 'react';
import type { Hasil } from '@/lib/aksi/hasil';
import { rupiah } from '@/lib/angka';
import type { Harga } from '@/lib/data/umum';
import { tombol } from './dasar/gaya';
import { IkonBarang } from './dasar/IkonBarang';
import { useKabar } from './dasar/Kabar';
import { Lembar } from './dasar/Lembar';

function fotoMaterial(nama: string): string | null {
  const k = nama.toLowerCase();
  if (k.includes('kardus')) return '/gambar/mat-kardus.jpg';
  if (k.includes('botol') || k.includes('plastik')) return '/gambar/mat-botol.jpg';
  if (k.includes('besi') || k.includes('logam')) return '/gambar/mat-besi.jpg';
  if (k.includes('kertas') || k.includes('koran') || k.includes('buku')) return '/gambar/mat-kertas.jpg';
  if (k.includes('aluminium') || k.includes('kaleng')) return '/gambar/mat-aluminium.jpg';
  return null;
}

/** Harga per kg yang bisa diketuk untuk diubah. Nota lama tidak ikut berubah. */
export function DaftarHarga({ harga, simpan }: { harga: Harga[]; simpan: (jenisId: string, perKg: number) => Promise<Hasil> }) {
  const [ubah, setUbah] = useState<Harga | null>(null);
  const [nilai, setNilai] = useState('');
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const angka = Number(nilai.replace(/\D/g, ''));
  const kirim = () => mulai(async () => {
    const h = await simpan(ubah!.id, angka);
    if (h.pesan) kabari(h.pesan, h.ok);
    if (h.ok) setUbah(null);
  });

  return (
    <>
      <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {harga.map((h) => {
          const foto = fotoMaterial(h.nama);
          return (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => {
                  setUbah(h);
                  setNilai(h.per_kg ? String(h.per_kg) : '');
                }}
                className="group flex h-full w-full items-center justify-between gap-3.5 rounded-[18px] border border-[#e5e9f0] bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#168f4d]/40 hover:shadow-[0_10px_24px_-12px_rgba(22,143,77,0.2)]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  {foto ? (
                    <img
                      src={foto}
                      alt={h.nama}
                      width={52}
                      height={52}
                      className="size-13 shrink-0 rounded-full border-2 border-[#eef8f2] object-cover shadow-2xs"
                    />
                  ) : (
                    <span className="grid size-13 shrink-0 place-items-center rounded-full border border-[#bbf7d0] bg-[#eef8f2]">
                      <IkonBarang ikon={h.ikon} className="size-8" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold text-tinta">{h.nama}</p>
                    {h.per_kg === null ? (
                      <p className="mt-0.5 text-[13px] font-bold text-bata">Belum diisi</p>
                    ) : (
                      <p className="mt-0.5 text-[17px] font-extrabold text-[#168f4d]">
                        {rupiah(h.per_kg)}
                        <span className="ml-1 text-[11px] font-medium text-abu">/ kg</span>
                      </p>
                    )}
                  </div>
                </div>

                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-garis bg-[#fafcfd] text-abu transition-colors group-hover:border-[#168f4d]/30 group-hover:bg-[#eef8f2] group-hover:text-[#168f4d]">
                  <PencilSimple weight="bold" size={16} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Lembar buka={!!ubah} tutup={() => setUbah(null)} judul={`Atur Harga ${ubah?.nama ?? ''} (per kg)`}>
        <form onSubmit={(e) => { e.preventDefault(); if (nilai) kirim(); }}>
          <label className="flex items-baseline gap-2 rounded-[16px] border-2 border-garis bg-[#fafcfd] px-5 pt-5 pb-4 focus-within:border-[#168f4d] focus-within:bg-white">
            <span className="text-[22px] font-bold text-abu">Rp</span>
            <input
              autoFocus
              aria-label="Harga baru dalam rupiah"
              inputMode="numeric"
              value={nilai ? angka.toLocaleString('id-ID') : ''}
              onChange={(e) => setNilai(e.target.value.replace(/\D/g, '').slice(0, 7))}
              className="angka w-full bg-transparent text-[44px] font-extrabold text-tinta focus:outline-none"
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            {[-500, -200, 200, 500].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => setNilai(String(Math.max(100, angka + delta)))}
                className="rounded-full border border-garis bg-[#fafcfd] px-3 py-1 text-[12px] font-semibold text-tinta hover:bg-[#eef8f2]"
              >
                {delta > 0 ? `+Rp ${delta}` : `-Rp ${Math.abs(delta)}`}
              </button>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-abu">
            Berlaku mulai sekarang. Nota yang sudah tersimpan sebelumnya tetap memakai harga lama.
          </p>
          <button disabled={!nilai || jalan || angka === ubah?.per_kg} className={tombol('utama', 'besar', 'mt-5 w-full')}>
            {jalan ? 'Menyimpan...' : 'Simpan Harga'}
          </button>
        </form>
      </Lembar>
    </>
  );
}

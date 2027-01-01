import 'server-only';
import { revalidatePath } from 'next/cache';
import { pesanPenjaga, sebagai, type Kueri } from '../db/index.ts';
import type { Peran } from '../kunjungan.ts';
import { pengguna, type Pengguna } from '../sesi.ts';

/** Jawaban semua aksi server. `salah` menunjuk kolom formulir yang perlu dibetulkan. */
export type Hasil<T = object> = { ok: true; pesan?: string } & Partial<T> | { ok: false; pesan: string; salah?: string };

export const gagal = (pesan: string, salah?: string): { ok: false; pesan: string; salah?: string } => ({ ok: false, pesan, salah });
export const beres = <T extends object>(pesan?: string, isi?: T) => ({ ok: true as const, pesan, ...isi });

/** Galat yang pesannya memang untuk pengguna. */
export class Tolak extends Error {
  constructor(pesan: string, readonly salah?: string) { super(pesan); }
}

/**
 * Pembungkus aksi: memeriksa peran, menjalankan pekerjaan di bawah Row Level Security,
 * menerjemahkan penolakan menjadi pesan, lalu menyegarkan halaman.
 */
export async function kerjakan<T extends object>(
  peran: Peran, kerja: (q: Kueri, p: Pengguna) => Promise<Hasil<T>>, unik?: [aturan: string, pesan: string],
): Promise<Hasil<T>> {
  const p = await pengguna();
  if (!p || p.peran !== peran) return gagal('Sesi kamu sudah berakhir. Masuk lagi, ya.');
  try {
    const hasil = await sebagai(p.id, (q) => kerja(q, p));
    revalidatePath('/', 'layout');
    return hasil;
  } catch (galat) {
    if (galat instanceof Tolak) return gagal(galat.message, galat.salah);
    if (unik && bentrok(galat, unik[0])) return gagal(unik[1], 'nama');
    const pesan = pesanPenjaga(galat);
    if (pesan) return gagal(pesan);
    console.error(galat);
    return gagal('Belum tersimpan. Periksa sambungan internet, lalu coba lagi.');
  }
}

export const bentrok = (galat: unknown, nama: string): boolean => {
  const g = galat as { code?: string; message?: string };
  return g?.code === '23505' && (g.message ?? '').includes(nama);
};

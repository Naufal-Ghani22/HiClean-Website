import { z } from 'zod';

/** Aturan isian yang dipakai bersama oleh semua formulir. */
export const namaAkun = z.string().trim().toLowerCase()
  .regex(/^[a-z0-9._]{4,30}$/, 'Nama akun 4 sampai 30 huruf kecil, angka, titik, atau garis bawah.')
  .refine((n) => !n.startsWith('juri.'), 'Nama akun ini dipakai untuk akun contoh.');
export const sandi = z.string().min(8, 'Kata sandi minimal 8 karakter.').max(100, 'Kata sandi terlalu panjang.');
export const nama = z.string().trim().min(2, 'Nama minimal 2 huruf.').max(40, 'Nama paling panjang 40 huruf.');
export const noRumah = z.coerce.number('Isi nomor rumah dengan angka.').int('Isi nomor rumah dengan angka.').min(1, 'Nomor rumah mulai dari 1.').max(99, 'Nomor rumah paling besar 99.');
export const kodeGang = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6,12}$/, 'Kode gang terdiri dari 6 sampai 12 huruf dan angka.');
export const hari = z.coerce.number().int().min(1).max(7);
export const jam = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Pilih jam jemput.');
export const uuid = z.uuid('Pilihan tidak dikenal.');
export const rupiahPerKg = z.coerce.number('Isi harga dengan angka.').int('Isi harga tanpa koma.').min(0, 'Harga tidak boleh minus.').max(1_000_000, 'Harga terlalu besar.');
export const alasan = z.string().trim().min(3, 'Tulis alasannya, minimal 3 huruf.').max(80, 'Alasan paling panjang 80 huruf.');
export const titik = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });

/** Mengambil pesan salah pertama beserta nama kolomnya. */
export function salahPertama(g: z.ZodError): { pesan: string; salah?: string } {
  const a = g.issues[0];
  return { pesan: a?.message ?? 'Ada isian yang belum benar.', salah: a?.path[0]?.toString() };
}

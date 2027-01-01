import 'server-only';
import { pasangMigrasi } from './migrasi.ts';
import { penggerakLokal, penggerakPostgres, type Jalankan, type Penggerak } from './penggerak.ts';

/** Tag template: kueri`select * from gang where id = ${id}`. Nilai selalu dikirim sebagai parameter. */
export type Kueri = <T = Record<string, unknown>>(teks: TemplateStringsArray, ...isi: unknown[]) => Promise<T[]>;

const simpan = globalThis as unknown as { __hiclean?: Promise<Penggerak> };

async function sambungkan(): Promise<Penggerak> {
  const alamat = process.env.DATABASE_URL;
  if (alamat) return penggerakPostgres(alamat);
  if (process.env.VERCEL) throw new Error('DATABASE_URL belum diisi di pengaturan Vercel.');

  const { mkdir } = await import('node:fs/promises');
  const { PGlite } = await import('@electric-sql/pglite');
  const folder = process.env.HICLEAN_DATA ?? '.data/pg';
  await mkdir(folder, { recursive: true });
  const db = penggerakLokal(await PGlite.create(folder));
  await pasangMigrasi(db);
  return db;
}

const penggerak = () => (simpan.__hiclean ??= sambungkan().catch((galat) => {
  simpan.__hiclean = undefined;
  throw galat;
}));

export function buatKueri(jalankan: Jalankan): Kueri {
  return ((teks: TemplateStringsArray, ...isi: unknown[]) =>
    jalankan(teks.reduce((a, b, i) => `${a}$${i}${b}`), isi.map((n) => n ?? null))) as Kueri;
}

const SKEMA = "select set_config('search_path', 'hiclean', true)";

/** Pekerjaan sistem: masuk, mendaftar, menyiapkan kunjungan. Tidak dibatasi RLS, jadi pakai seperlunya. */
export async function sistem<T>(kerja: (kueri: Kueri) => Promise<T>): Promise<T> {
  return (await penggerak()).transaksi(async (jalankan) => {
    await jalankan(SKEMA, []);
    return kerja(buatKueri(jalankan));
  });
}

/** Semua permintaan pengguna lewat sini. Row Level Security menyaring barisnya menurut `penggunaId`. */
export async function sebagai<T>(penggunaId: string, kerja: (kueri: Kueri) => Promise<T>): Promise<T> {
  return (await penggerak()).transaksi(async (jalankan) => {
    await jalankan(`${SKEMA}, set_config('app.pengguna', $1, true), set_config('role', 'hiclean_app', true)`, [penggunaId]);
    return kerja(buatKueri(jalankan));
  });
}

/** Pesan dari penjaga di basis data (kode HC...) aman ditampilkan ke pengguna. */
export function pesanPenjaga(galat: unknown): string | null {
  const g = galat as { code?: string; message?: string } | null;
  return g?.code?.startsWith('HC') && g.message ? g.message : null;
}

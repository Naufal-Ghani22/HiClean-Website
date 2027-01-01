import type { PGlite } from '@electric-sql/pglite';

/** Menjalankan satu perintah SQL dengan parameter $1, $2, dan seterusnya. */
export type Jalankan = (teks: string, isi: unknown[]) => Promise<Record<string, unknown>[]>;

export interface Penggerak {
  transaksi<T>(kerja: (jalankan: Jalankan) => Promise<T>): Promise<T>;
  /** Untuk berkas migrasi yang berisi banyak perintah sekaligus. */
  mentah(teks: string): Promise<void>;
  tutup(): Promise<void>;
}

/** PostgreSQL sungguhan, misalnya Supabase lewat Transaction pooler. */
export async function penggerakPostgres(alamat: string): Promise<Penggerak> {
  const { default: postgres } = await import('postgres');
  const sql = postgres(alamat, { prepare: false, max: 4, idle_timeout: 20, onnotice: () => {} });
  return {
    transaksi: (kerja) =>
      sql.begin((tx) => kerja(async (teks, isi) => [...(await tx.unsafe(teks, isi as never[]))])) as unknown as Promise<never>,
    mentah: async (teks) => void (await sql.unsafe(teks)),
    tutup: () => sql.end(),
  };
}

/** PostgreSQL di dalam proses Node, dipakai saat pengembangan dan pengujian. */
export function penggerakLokal(db: PGlite): Penggerak {
  return {
    transaksi: (kerja) =>
      db.transaction((tx) => kerja(async (teks, isi) => (await tx.query<Record<string, unknown>>(teks, isi)).rows)),
    mentah: async (teks) => void (await db.exec(teks)),
    tutup: () => db.close(),
  };
}

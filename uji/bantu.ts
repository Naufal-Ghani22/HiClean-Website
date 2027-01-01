import { PGlite } from '@electric-sql/pglite';
import { pasangMigrasi } from '../lib/db/migrasi.ts';
import { penggerakLokal } from '../lib/db/penggerak.ts';

/** Basis data kosong di memori, skemanya sama persis dengan yang dipakai aplikasi. */
export async function dbUji() {
  const db = penggerakLokal(await PGlite.create());
  await pasangMigrasi(db);
  (globalThis as { __hiclean?: unknown }).__hiclean = Promise.resolve(db);
  return db;
}

import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { tanamContoh, waktuMulai, type HasilBenih } from '../lib/contoh/benih.ts';
import { pasangMigrasi } from '../lib/db/migrasi.ts';
import { penggerakPostgres, type Penggerak } from '../lib/db/penggerak.ts';

/** Jalur yang dipakai saat tayang: pustaka `postgres` lewat jaringan, sama seperti ke Supabase. */
const PORT = 54329;
const ALAMAT = `postgres://postgres:postgres@127.0.0.1:${PORT}/postgres?sslmode=disable`;
const ASLI = new Date('2027-01-01T05:00:00Z');
let server: PGLiteSocketServer;
let db: Penggerak;
let index: typeof import('../lib/db/index.ts');
let a: HasilBenih;

beforeAll(async () => {
  server = new PGLiteSocketServer({ db: await PGlite.create(), port: PORT, host: '127.0.0.1' });
  await server.start();
  db = await penggerakPostgres(ALAMAT);
  expect(await pasangMigrasi(db)).toHaveLength(3);
  expect(await pasangMigrasi(db)).toHaveLength(0);
  await db.tutup();
  process.env.DATABASE_URL = ALAMAT;
  index = await import('../lib/db/index.ts');
  a = await index.sistem((q) => tanamContoh(q, ASLI));
});
afterAll(async () => { delete process.env.DATABASE_URL; await server.stop(); });

it('tanggal, angka, dan larik terbaca sama seperti di basis data lokal', async () => {
  const [s] = await index.sebagai(a.orang.warga, (q) => q<{ tanggal: string; berat: number; jenis: string[] }>`
    select k.tanggal::text as tanggal, sum(i.berat_kg)::float8 as berat, array_agg(distinct j.nama) as jenis
    from setoran s join kunjungan k on k.id = s.kunjungan_id join setoran_item i on i.setoran_id = s.id join jenis_barang j on j.id = i.jenis_id
    group by k.tanggal order by k.tanggal desc limit 1`);
  expect(s!.tanggal).toMatch(/^\d{4}-\d\d-\d\d$/);
  expect(typeof s!.berat).toBe('number');
  expect(Array.isArray(s!.jenis)).toBe(true);
  expect(s!.tanggal < waktuMulai(ASLI).rabu).toBe(true);
});

it('hak akses per baris tetap berlaku', async () => {
  const n = await index.sebagai(a.orang.warga, (q) => q<{ warga_id: string }>`select warga_id from setoran`);
  expect(new Set(n.map((x) => x.warga_id))).toEqual(new Set([a.orang.warga]));
  await expect(index.sebagai(a.orang.pengelola, (q) => q`select * from akun`)).rejects.toThrow(/permission denied/);
});

it('peran kembali seperti semula setelah transaksi selesai', async () => {
  const [b] = await index.sistem((q) => q<{ siapa: string }>`select current_user::text as siapa`);
  expect(b!.siapa).toBe('postgres');
});

it('galat di tengah transaksi membatalkan semuanya', async () => {
  await expect(index.sistem(async (q) => {
    await q`update gang set nama = 'Berubah' where wilayah_id = ${a.wilayahId} and nama = 'Gang Melati'`;
    throw new Error('berhenti');
  })).rejects.toThrow('berhenti');
  expect(await index.sistem((q) => q`select 1 from gang where nama = 'Berubah'`)).toHaveLength(0);
});

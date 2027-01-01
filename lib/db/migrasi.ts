import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Penggerak } from './penggerak.ts';

const FOLDER = path.join(process.cwd(), 'db', 'migrasi');

/** Menjalankan berkas di db/migrasi yang belum pernah dijalankan, sesuai urutan namanya. */
export async function pasangMigrasi(db: Penggerak): Promise<string[]> {
  await db.mentah('create table if not exists public.hiclean_migrasi (nama text primary key, pada timestamptz not null default now())');
  await db.mentah('alter table public.hiclean_migrasi enable row level security');
  const sudah = new Set(
    (await db.transaksi((q) => q('select nama from public.hiclean_migrasi', []))).map((b) => String(b.nama)),
  );
  const baru = (await readdir(FOLDER)).filter((n) => n.endsWith('.sql') && !sudah.has(n)).sort();
  for (const nama of baru) {
    const isi = await readFile(path.join(FOLDER, nama), 'utf8');
    await db.mentah(`begin;\n${isi}\ninsert into public.hiclean_migrasi (nama) values ('${nama}');\ncommit;\nreset search_path;`);
  }
  return baru;
}

// Memasang skema ke PostgreSQL di DATABASE_URL. Aman dijalankan berulang.
import { pasangMigrasi } from '../lib/db/migrasi.ts';
import { penggerakPostgres } from '../lib/db/penggerak.ts';

const alamat = process.env.DATABASE_URL;
if (!alamat) {
  console.error('Isi DATABASE_URL dulu.');
  process.exit(1);
}
const db = await penggerakPostgres(alamat);
const baru = await pasangMigrasi(db);
console.log(baru.length ? `Terpasang: ${baru.join(', ')}` : 'Skema sudah terbaru.');
await db.tutup();

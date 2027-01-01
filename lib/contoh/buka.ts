import 'server-only';
import { sistem } from '../db/index.ts';
import type { Peran } from '../kunjungan.ts';
import { bukaSesi, pasangKuki } from '../sesi.ts';
import { tanamContoh } from './benih.ts';
import { bersihkanRuang } from './ruang.ts';

/** Membuat ruang contoh baru lalu masuk sebagai salah satu tokohnya. */
export async function bukaRuang(peran: Peran) {
  const token = await sistem(async (q) => {
    await bersihkanRuang(q);
    const ruang = await tanamContoh(q);
    return bukaSesi(q, ruang.orang[peran]);
  });
  await pasangKuki(token);
}

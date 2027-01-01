import type { Kueri } from '../db/index.ts';
import type { Peran } from '../kunjungan.ts';
import { tambahHari, waktuWib } from '../waktu.ts';

/** Akun untuk juri. Setiap kali masuk, pemakainya mendapat ruang contoh baru yang tidak dipakai orang lain. */
export const SANDI_JURI = 'hiclean2027';
export const AKUN_JURI: Record<string, Peran> = { 'juri.warga': 'warga', 'juri.pengepul': 'pengepul', 'juri.pengelola': 'pengelola' };

export const TAHAP = ['sore', 'pagi', 'besok'] as const;
export type Tahap = (typeof TAHAP)[number];

/** Tiga titik waktu yang bisa dilompati di ruang contoh. `rabu` adalah tanggal jemputnya. */
export const waktuTahap = (rabu: string, tahap: Tahap): Date =>
  tahap === 'sore' ? waktuWib(tambahHari(rabu, -1), '16:00') : tahap === 'pagi' ? waktuWib(rabu, '06:55') : waktuWib(tambahHari(rabu, 1), '08:00');

export const bacaTahap = (rabu: string, hariIni: string): Tahap => (hariIni < rabu ? 'sore' : hariIni === rabu ? 'pagi' : 'besok');

/** Orang yang diperankan di ruang contoh. */
export const TOKOH: Record<Peran, string> = { warga: 'Mbak Sari', pengepul: 'Pak Slamet', pengelola: 'Bu Ningsih' };

const MAKS_RUANG = 400;

/** Menghapus ruang contoh yang sudah tiga hari tidak dipakai, atau yang tertua kalau terlalu banyak. */
export async function bersihkanRuang(q: Kueri) {
  const lama = await q<{ id: string }>`
    select id from (select id, waktu_disetel, row_number() over (order by waktu_disetel desc) as urut from wilayah where contoh) r
    where waktu_disetel < now() - interval '3 days' or urut > ${MAKS_RUANG} limit 20`;
  for (const { id } of lama) await hapusRuang(q, id);
}

export async function hapusRuang(q: Kueri, id: string) {
  const [ada] = await q`select 1 from wilayah where id = ${id} and contoh`;
  if (!ada) return;
  await q`delete from setoran s using kunjungan k, gang g where s.kunjungan_id = k.id and k.gang_id = g.id and g.wilayah_id = ${id}`;
  await q`delete from kunjungan k using gang g where k.gang_id = g.id and g.wilayah_id = ${id}`;
  await q`delete from jadwal j using gang g where j.gang_id = g.id and g.wilayah_id = ${id}`;
  await q`delete from profil where wilayah_id = ${id}`;
  await q`delete from wilayah where id = ${id}`;
}

export async function cariTokoh(q: Kueri, wilayahId: string, peran: Peran): Promise<string | null> {
  const [b] = await q<{ id: string }>`select p.id from profil p join wilayah w on w.id = p.wilayah_id
    where w.id = ${wilayahId} and w.contoh and p.peran = ${peran}::peran and p.nama = ${TOKOH[peran]}`;
  return b?.id ?? null;
}

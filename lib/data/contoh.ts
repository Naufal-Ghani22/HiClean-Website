import 'server-only';
import { sistem } from '../db/index.ts';
import { bacaTahap, TOKOH, type Tahap } from '../contoh/ruang.ts';
import type { Pengguna } from '../sesi.ts';

export interface KeadaanContoh { tahap: Tahap; rabu: string; menandai: boolean; tiba: boolean; kunjungan: string | null; setoran: string | null; dibuka: boolean }

/** Sejauh mana alur utama sudah dijalankan di ruang contoh ini. Dipakai bilah panduan. */
export async function keadaanContoh(p: Pengguna): Promise<KeadaanContoh | null> {
  if (!p.contoh || !p.tanggal_contoh) return null;
  const [b] = await sistem((q) => q<Omit<KeadaanContoh, 'tahap' | 'rabu'>>`
    select k.id as kunjungan, k.tiba_pada is not null as tiba, coalesce(t.kantong > 0, false) as menandai, s.id as setoran, s.dibuka_pada is not null as dibuka
    from profil w join kunjungan k on k.gang_id = w.gang_id and k.tanggal = ${p.tanggal_contoh}::date
      left join tanda_ada t on t.kunjungan_id = k.id and t.warga_id = w.id left join setoran s on s.kunjungan_id = k.id and s.warga_id = w.id
    where w.wilayah_id = ${p.wilayah_id} and w.nama = ${TOKOH.warga}`);
  const tahap = bacaTahap(p.tanggal_contoh, p.hariIni);
  return { kunjungan: null, tiba: false, menandai: false, setoran: null, dibuka: false, ...b, tahap, rabu: p.tanggal_contoh };
}

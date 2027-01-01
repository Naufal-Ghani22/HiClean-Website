import type { Kueri } from './db/index.ts';

const sudah = new Set<string>();

/**
 * Membuat baris kunjungan dari jadwal tetap: seminggu ke depan dan semua minggu yang sudah lewat.
 * Minggu yang terlewat tetap dibuat walaupun tidak ada yang membuka aplikasi, supaya ketidakhadiran ikut tercatat.
 */
export async function siapkanKunjungan(q: Kueri, wilayahId: string, hariIni: string, paksa = false) {
  const kunci = `${wilayahId}|${hariIni}`;
  if (!paksa && sudah.has(kunci)) return;
  await q`insert into kunjungan (gang_id, tanggal, jam, pengepul_tetap_id, pengepul_id)
    select j.gang_id, d::date, j.jam, j.pengepul_id, j.pengepul_id
    from jadwal j join gang g on g.id = j.gang_id
    cross join lateral generate_series(greatest(j.mulai, ${hariIni}::date - 84), ${hariIni}::date + 7, interval '1 day') d
    where g.wilayah_id = ${wilayahId} and extract(isodow from d) = j.hari
    on conflict (gang_id, tanggal) do nothing`;
  if (sudah.size > 5000) sudah.clear();
  sudah.add(kunci);
}

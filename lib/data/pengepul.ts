import 'server-only';
import { sebagai } from '../db/index.ts';
import type { Pengguna } from '../sesi.ts';
import { hargaPengepul, type Kunjungan } from './umum.ts';

export interface PerhentianRute extends Kunjungan { berlokasi: boolean; rumah: number; kantong: number; sudah: number; rupiah: number; jumlah_rumah: number }
export interface RumahRute { id: string; nama: string; no_rumah: number; kantong: number | null; jenis: string; setoran_id: string | null; total: number | null; patokan: string; bantu: boolean; titip: number | null; catatan: string; lewat: string | null }

/** Semua kunjungan milik pengepul mulai hari ini, termasuk gang yang belum ada tandanya. */
export async function ruteDepan(p: Pengguna): Promise<PerhentianRute[]> {
  return sebagai(p.id, (q) => q<PerhentianRute>`
    select k.id, k.gang_id, g.nama as gang, g.jumlah_rumah, k.tanggal::text, k.jam::text, k.pengepul_id, b.nama as pengepul, t.nama as pengepul_tetap,
      k.pengepul_id <> k.pengepul_tetap_id as diganti, k.berhalangan_pada, k.konfirmasi_pada, k.alasan, k.tiba_pada, k.tiba_jarak_m, k.selesai_pada, g.lat is not null as berlokasi,
      (select count(*)::int from tanda_ada a where a.kunjungan_id = k.id and a.kantong > 0) as rumah,
      (select coalesce(sum(a.kantong), 0)::int from tanda_ada a where a.kunjungan_id = k.id) as kantong,
      (select count(*)::int from setoran s where s.kunjungan_id = k.id) as sudah,
      (select coalesce(sum(s.total), 0)::int from setoran s where s.kunjungan_id = k.id) as rupiah
    from kunjungan k join gang g on g.id = k.gang_id join profil b on b.id = k.pengepul_id join profil t on t.id = k.pengepul_tetap_id
    where k.pengepul_id = ${p.id} and k.tanggal between ${p.hariIni}::date and ${p.hariIni}::date + 7
    order by k.tanggal, k.jam, g.urutan`);
}

export async function isiGang(p: Pengguna, kunjunganId: string) {
  return sebagai(p.id, async (q) => {
    const [k] = await q<Kunjungan & { jumlah_rumah: number; pengepul_tetap_id: string; berlokasi: boolean }>`
      select k.id, k.gang_id, g.nama as gang, g.jumlah_rumah, k.tanggal::text, k.jam::text, k.pengepul_id, b.nama as pengepul, t.nama as pengepul_tetap,
        k.pengepul_tetap_id, k.pengepul_id <> k.pengepul_tetap_id as diganti, k.berhalangan_pada, k.konfirmasi_pada, k.alasan, k.tiba_pada, k.tiba_jarak_m, k.selesai_pada, g.lat is not null as berlokasi
      from kunjungan k join gang g on g.id = k.gang_id join profil b on b.id = k.pengepul_id join profil t on t.id = k.pengepul_tetap_id
      where k.id = ${kunjunganId} and k.pengepul_id = ${p.id}`;
    if (!k) return null;
    const rumah = await q<RumahRute>`
      select w.id, w.nama, w.no_rumah, w.patokan, a.kantong, coalesce(a.bantu_angkat, false) as bantu, a.titip_no as titip, coalesce(a.catatan, '') as catatan,
        l.alasan as lewat, s.id as setoran_id, s.total,
        coalesce((select string_agg(j.nama, ', ' order by j.urutan) from jenis_barang j where j.id = any(a.jenis_perkiraan)), '') as jenis
      from profil w left join tanda_ada a on a.warga_id = w.id and a.kunjungan_id = ${k.id}
        left join setoran s on s.warga_id = w.id and s.kunjungan_id = ${k.id} left join lewat l on l.warga_id = w.id and l.kunjungan_id = ${k.id}
      where w.gang_id = ${k.gang_id} and w.peran = 'warga' and (w.aktif or s.id is not null) order by w.no_rumah`;
    return { kunjungan: k, rumah };
  });
}

/** Rumah yang masih harus didatangi, urut nomor supaya petugas cukup berjalan sekali. */
export const rumahTujuan = (rumah: RumahRute[]): RumahRute[] => rumah.filter((r) => r.kantong && !r.setoran_id && !r.lewat);

/** Harga memakai daftar pengepul tetap gang itu, jadi warga menerima harga yang sudah mereka lihat walaupun petugasnya diganti. */
export async function bahanTimbang(p: Pengguna, kunjunganId: string, wargaId: string) {
  const isi = await isiGang(p, kunjunganId);
  const rumah = isi?.rumah.find((r) => r.id === wargaId);
  if (!isi || !rumah) return null;
  return sebagai(p.id, async (q) => {
    const harga = (await hargaPengepul(q, isi.kunjungan.pengepul_tetap_id, p.sekarang)).filter((h) => h.per_kg !== null);
    const dugaan = await q<{ id: string }>`select unnest(jenis_perkiraan) as id from tanda_ada where kunjungan_id = ${kunjunganId} and warga_id = ${wargaId}`;
    const lama = rumah.setoran_id
      ? await q<{ jenis_id: string; berat_kg: number }>`select jenis_id, berat_kg::float8 from setoran_item where setoran_id = ${rumah.setoran_id}`
      : [];
    return { ...isi, rumahIni: rumah, harga, dugaan: dugaan.map((d) => d.id), lama };
  });
}

export async function rekapPengepul(p: Pengguna, tanggal?: string) {
  return sebagai(p.id, async (q) => {
    const hari = await q<{ tanggal: string; berat: number; rupiah: number; rumah: number }>`
      select k.tanggal::text, sum(s.total)::int as rupiah, count(*)::int as rumah,
        sum((select sum(i.berat_kg) from setoran_item i where i.setoran_id = s.id))::float8 as berat
      from setoran s join kunjungan k on k.id = s.kunjungan_id where s.pengepul_id = ${p.id}
      group by k.tanggal order by k.tanggal desc limit 12`;
    const pilih = hari.find((h) => h.tanggal === tanggal) ?? hari[0] ?? null;
    if (!pilih) return { hari, pilih, jenis: [], nota: [] };
    const jenis = await q<{ nama: string; ikon: string; berat: number; rupiah: number }>`
      select j.nama, j.ikon, sum(i.berat_kg)::float8 as berat, sum(i.subtotal)::int as rupiah
      from setoran_item i join setoran s on s.id = i.setoran_id join kunjungan k on k.id = s.kunjungan_id join jenis_barang j on j.id = i.jenis_id
      where s.pengepul_id = ${p.id} and k.tanggal = ${pilih.tanggal}::date group by j.id, j.nama, j.ikon, j.urutan order by berat desc, j.urutan`;
    const nota = await q<{ id: string; nama: string; no_rumah: number; gang: string; total: number }>`
      select s.id, w.nama, w.no_rumah, g.nama as gang, s.total from setoran s join kunjungan k on k.id = s.kunjungan_id
        join gang g on g.id = k.gang_id join profil w on w.id = s.warga_id
      where s.pengepul_id = ${p.id} and k.tanggal = ${pilih.tanggal}::date order by g.urutan, w.no_rumah`;
    return { hari, pilih, jenis, nota };
  });
}

export const hargaSaya = (p: Pengguna) => sebagai(p.id, (q) => hargaPengepul(q, p.id, p.sekarang));

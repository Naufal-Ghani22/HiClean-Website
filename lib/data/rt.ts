import 'server-only';
import { sebagai } from '../db/index.ts';
import type { Pengguna } from '../sesi.ts';
import { hariKe, tambahHari } from '../waktu.ts';
import { hargaPengepul, type Kunjungan } from './umum.ts';

export interface GangRt {
  id: string; nama: string; kode: string; jumlah_rumah: number; warga: number;
  hari: number | null; jam: string | null; pengepul_id: string | null; pengepul: string | null;
}
export interface Petugas { id: string; nama: string; aktif: boolean; gang: number }
export interface KunjunganRt extends Kunjungan { rumah: number; kantong: number; sudah: number; berat: number }

const gangRt = (q: Parameters<Parameters<typeof sebagai>[1]>[0]) => q<GangRt>`
  select g.id, g.nama, g.kode, g.jumlah_rumah, j.hari, j.jam::text, j.pengepul_id, p.nama as pengepul,
    (select count(*)::int from profil w where w.gang_id = g.id and w.peran = 'warga' and w.aktif) as warga
  from gang g left join jadwal j on j.gang_id = g.id left join profil p on p.id = j.pengepul_id order by g.urutan, g.nama`;

const petugasRt = (q: Parameters<Parameters<typeof sebagai>[1]>[0]) => q<Petugas>`
  select p.id, p.nama, p.aktif, (select count(*)::int from jadwal j where j.pengepul_id = p.id) as gang
  from profil p where p.peran = 'pengepul' order by p.nama`;

export const daftarGang = (p: Pengguna) => sebagai(p.id, gangRt);
export const daftarPetugas = (p: Pengguna) => sebagai(p.id, petugasRt);

export async function jadwalMinggu(p: Pengguna) {
  return sebagai(p.id, async (q) => {
    const senin = tambahHari(p.hariIni, 1 - hariKe(p.hariIni));
    const minggu = await q<KunjunganRt>`
      select k.id, k.gang_id, g.nama as gang, k.tanggal::text, k.jam::text, k.pengepul_id, b.nama as pengepul, t.nama as pengepul_tetap,
        k.pengepul_id <> k.pengepul_tetap_id as diganti, k.berhalangan_pada, k.tiba_pada, k.selesai_pada,
        (select count(*)::int from tanda_ada a where a.kunjungan_id = k.id and a.kantong > 0) as rumah,
        (select coalesce(sum(a.kantong), 0)::int from tanda_ada a where a.kunjungan_id = k.id) as kantong,
        (select count(*)::int from setoran s where s.kunjungan_id = k.id) as sudah,
        (select coalesce(sum(i.berat_kg), 0)::float8 from setoran s join setoran_item i on i.setoran_id = s.id where s.kunjungan_id = k.id) as berat
      from kunjungan k join gang g on g.id = k.gang_id join profil b on b.id = k.pengepul_id join profil t on t.id = k.pengepul_tetap_id
      where k.tanggal between ${senin}::date and ${senin}::date + 6 order by k.tanggal, k.jam, g.urutan`;
    const gang = await gangRt(q);
    const petugas = await petugasRt(q);
    const [laporan] = await q<{ n: number }>`select count(*)::int as n from laporan where selesai_pada is null`;
    const harga = gang.find((g) => g.pengepul_id) ? await hargaPengepul(q, gang.find((g) => g.pengepul_id)!.pengepul_id!, p.sekarang) : [];
    return { senin, minggu, gang, petugas, laporan: laporan?.n ?? 0, adaHarga: harga.some((h) => h.per_kg !== null) };
  });
}

/** Kunjungan berikutnya tiap gang, dipakai teks pengingat dan poster. */
export async function pengingatGang(p: Pengguna, gangId: string) {
  return sebagai(p.id, async (q) => {
    const gang = (await gangRt(q)).find((g) => g.id === gangId);
    if (!gang) return null;
    const [depan] = await q<{ tanggal: string; jam: string; pengepul: string }>`
      select k.tanggal::text, k.jam::text, b.nama as pengepul from kunjungan k join profil b on b.id = k.pengepul_id
      where k.gang_id = ${gangId} and k.tanggal >= ${p.hariIni}::date and k.selesai_pada is null order by k.tanggal limit 1`;
    const harga = gang.pengepul_id ? (await hargaPengepul(q, gang.pengepul_id, p.sekarang)).filter((h) => h.per_kg !== null) : [];
    return { gang, depan: depan ?? null, harga };
  });
}

export interface MingguRekap { senin: string; berat: number; rupiah: number; rumah: number; kunjungan: number; datang: number }

export async function riwayatRt(p: Pengguna) {
  return sebagai(p.id, async (q) => {
    const mulai = tambahHari(p.hariIni, 1 - hariKe(p.hariIni) - 7 * 8);
    const minggu = await q<MingguRekap>`
      select date_trunc('week', k.tanggal)::date::text as senin,
        count(*)::int as kunjungan, count(k.tiba_pada)::int as datang,
        coalesce(sum(s.berat), 0)::float8 as berat, coalesce(sum(s.rupiah), 0)::int as rupiah, coalesce(sum(s.rumah), 0)::int as rumah
      from kunjungan k left join lateral (
        select sum(i.berat_kg) as berat, sum(i.subtotal) as rupiah, count(distinct n.id) as rumah
        from setoran n join setoran_item i on i.setoran_id = n.id where n.kunjungan_id = k.id) s on true
      where k.tanggal >= ${mulai}::date and (k.tanggal < ${p.hariIni}::date or k.tiba_pada is not null)
      group by 1 order by 1`;
    const kunjungan = await q<Kunjungan>`
      select k.id, k.gang_id, g.nama as gang, k.tanggal::text, k.jam::text, k.pengepul_id, b.nama as pengepul, t.nama as pengepul_tetap,
        k.pengepul_id <> k.pengepul_tetap_id as diganti, k.berhalangan_pada, k.tiba_pada, k.selesai_pada
      from kunjungan k join gang g on g.id = k.gang_id join profil b on b.id = k.pengepul_id join profil t on t.id = k.pengepul_tetap_id
      where k.tanggal >= ${mulai}::date and (k.tanggal < ${p.hariIni}::date or k.tiba_pada is not null) order by g.urutan, k.tanggal`;
    const jenis = await q<{ nama: string; ikon: string; berat: number }>`
      select j.nama, j.ikon, sum(i.berat_kg)::float8 as berat from setoran_item i join setoran s on s.id = i.setoran_id
        join kunjungan k on k.id = s.kunjungan_id join jenis_barang j on j.id = i.jenis_id
      where k.tanggal >= ${mulai}::date group by j.id, j.nama, j.ikon order by berat desc`;
    return { minggu, kunjungan, jenis };
  });
}

export const daftarWarga = (p: Pengguna) => sebagai(p.id, (q) => q<{
  id: string; nama: string; no_rumah: number; gang_id: string; gang: string; nota: number; berat: number; terakhir: string | null;
}>`select w.id, w.nama, w.no_rumah, w.gang_id, g.nama as gang, count(distinct s.id)::int as nota, coalesce(sum(i.berat_kg), 0)::float8 as berat,
     max(k.tanggal)::text as terakhir
   from profil w join gang g on g.id = w.gang_id left join setoran s on s.warga_id = w.id left join setoran_item i on i.setoran_id = s.id
     left join kunjungan k on k.id = s.kunjungan_id
   where w.peran = 'warga' and w.aktif group by w.id, g.nama, g.urutan order by g.urutan, w.no_rumah`);

export async function hargaWilayah(p: Pengguna) {
  return sebagai(p.id, async (q) => {
    const petugas = (await petugasRt(q)).filter((x) => x.aktif);
    const daftar: { petugas: Petugas; harga: Awaited<ReturnType<typeof hargaPengepul>> }[] = [];
    for (const x of petugas) daftar.push({ petugas: x, harga: await hargaPengepul(q, x.id, p.sekarang) });
    return daftar;
  });
}

export interface LaporanRt {
  id: string; hal: string; isi: string; dibuat: Date; tanggapan: string | null; selesai_pada: Date | null;
  setoran_id: string; nomor: string; total: number; tanggal: string; gang: string; warga: string; no_rumah: number; pengepul: string;
}
export const daftarLaporan = (p: Pengguna) => sebagai(p.id, (q) => q<LaporanRt>`
  select l.id, l.hal, l.isi, l.dibuat, l.tanggapan, l.selesai_pada, s.id as setoran_id, s.nomor, s.total, k.tanggal::text, g.nama as gang,
    w.nama as warga, w.no_rumah, b.nama as pengepul
  from laporan l join setoran s on s.id = l.setoran_id join kunjungan k on k.id = s.kunjungan_id join gang g on g.id = k.gang_id
    join profil w on w.id = s.warga_id join profil b on b.id = s.pengepul_id
  order by l.selesai_pada is not null, l.dibuat desc`);

export const barisUnduhan = (p: Pengguna) => sebagai(p.id, (q) => q<{
  tanggal: string; gang: string; no_rumah: number; warga: string; pengepul: string; nomor: string; jenis: string; berat: number; harga: number; subtotal: number;
}>`select k.tanggal::text, g.nama as gang, w.no_rumah, w.nama as warga, b.nama as pengepul, s.nomor, j.nama as jenis, i.berat_kg::float8 as berat,
     i.harga_per_kg as harga, i.subtotal
   from setoran_item i join setoran s on s.id = i.setoran_id join kunjungan k on k.id = s.kunjungan_id join gang g on g.id = k.gang_id
     join profil w on w.id = s.warga_id join profil b on b.id = s.pengepul_id join jenis_barang j on j.id = i.jenis_id
   order by k.tanggal, g.urutan, w.no_rumah, j.urutan`);

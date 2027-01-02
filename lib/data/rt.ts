import 'server-only';
import { sebagai } from '../db/index.ts';
import type { Pengguna } from '../sesi.ts';
import { teksPengingat } from '../pengingat.ts';
import { hariKe, tambahHari } from '../waktu.ts';
import { hargaPengepul, type Kunjungan } from './umum.ts';

export interface GangRt {
  id: string; nama: string; kode: string; jumlah_rumah: number; warga: number;
  hari: number | null; jam: string | null; pengepul_id: string | null; pengepul: string | null;
  lat: number | null; lng: number | null; saldo: number;
}
export interface Petugas { id: string; nama: string; aktif: boolean; gang: number }
export interface KunjunganRt extends Kunjungan { rumah: number; kantong: number; sudah: number; berat: number }

const gangRt = (q: Parameters<Parameters<typeof sebagai>[1]>[0]) => q<GangRt>`
  select g.id, g.nama, g.kode, g.jumlah_rumah, j.hari, j.jam::text, j.pengepul_id, p.nama as pengepul, g.lat, g.lng, saldo_kas(g.id) as saldo,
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
        k.pengepul_id <> k.pengepul_tetap_id as diganti, k.berhalangan_pada, k.konfirmasi_pada, k.alasan, k.tiba_pada, k.tiba_jarak_m, k.selesai_pada,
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

export const laporanTerbuka = (p: Pengguna) =>
  sebagai(p.id, async (q) => (await q<{ n: number }>`select count(*)::int as n from laporan where selesai_pada is null`)[0]?.n ?? 0);

export interface SedekahTunggu { id: string; jumlah: number; gang: string; warga: string; no_rumah: number }
export interface RumahLewat { id: string; alasan: string; gang: string; tanggal: string; warga: string; no_rumah: number }

/** Semua yang menunggu keputusan pengelola, dibaca sekali jalan untuk halaman Pantau. */
export const tindakanRt = (p: Pengguna) => sebagai(p.id, async (q) => {
  const sedekah = await q<SedekahTunggu>`select c.id, c.jumlah, g.nama as gang, w.nama as warga, w.no_rumah from kas_gang c join gang g on g.id = c.gang_id
    join setoran s on s.id = c.setoran_id join profil w on w.id = s.warga_id where c.diterima_pada is null order by c.dibuat`;
  const lewat = await q<RumahLewat>`select l.id, l.alasan, g.nama as gang, k.tanggal::text, w.nama as warga, w.no_rumah from lewat l join kunjungan k on k.id = l.kunjungan_id
    join gang g on g.id = k.gang_id join profil w on w.id = l.warga_id where k.tanggal between ${tambahHari(p.hariIni, -6)}::date and ${p.hariIni}::date order by k.tanggal desc, g.urutan, w.no_rumah`;
  const depan = await q<KunjunganRt>`
    select k.id, k.gang_id, g.nama as gang, k.tanggal::text, k.jam::text, k.pengepul_id, b.nama as pengepul, t.nama as pengepul_tetap,
      k.pengepul_id <> k.pengepul_tetap_id as diganti, k.berhalangan_pada, k.konfirmasi_pada, k.alasan, k.tiba_pada, k.tiba_jarak_m, k.selesai_pada,
      0 as rumah, 0 as kantong, 0 as sudah, 0 as berat
    from kunjungan k join gang g on g.id = k.gang_id join profil b on b.id = k.pengepul_id join profil t on t.id = k.pengepul_tetap_id
    where k.tanggal between ${p.hariIni}::date and ${p.hariIni}::date + 7 and k.tiba_pada is null order by k.tanggal, k.jam, g.urutan`;
  const [angka] = await q<{ kunjungan: number; datang: number }>`select count(*)::int as kunjungan, count(tiba_pada)::int as datang from kunjungan
    where tanggal between ${tambahHari(p.hariIni, -56)}::date and ${tambahHari(p.hariIni, -1)}::date`;
  const [berat] = await q<{ kg: number; rumah: number }>`select coalesce(sum(i.berat_kg), 0)::float8 as kg, count(distinct s.warga_id)::int as rumah
    from setoran s join setoran_item i on i.setoran_id = s.id join kunjungan k on k.id = s.kunjungan_id
    where k.tanggal between ${tambahHari(p.hariIni, -6)}::date and ${p.hariIni}::date`;
  return { sedekah, lewat, depan, datang: angka?.datang ?? 0, kunjungan: angka?.kunjungan ?? 0, kgMinggu: berat?.kg ?? 0, rumahMinggu: berat?.rumah ?? 0 };
});

/** Hari-hari yang punya rute di sekitar hari ini, untuk pilihan di peta pantauan. */
export const hariRute = (p: Pengguna) => sebagai(p.id, async (q) => (await q<{ tanggal: string }>`
  select distinct tanggal::text from kunjungan where tanggal between ${tambahHari(p.hariIni, -3)}::date and ${p.hariIni}::date + 6 order by tanggal`).map((x) => x.tanggal));

export interface KinerjaPetugas { id: string; nama: string; aktif: boolean; gang: string | null; tugas: number; datang: number; digantikan: number; menit: number | null; kg: number; lewat: number }
/** Delapan minggu terakhir. Menit positif berarti lewat dari jam jadwal. */
export const kinerjaPetugas = (p: Pengguna) => sebagai(p.id, (q) => q<KinerjaPetugas>`
  with v as (select * from kunjungan where tanggal between ${tambahHari(p.hariIni, -56)}::date and ${tambahHari(p.hariIni, -1)}::date)
  select b.id, b.nama, b.aktif,
    (select string_agg(g.nama, ', ' order by g.urutan) from jadwal j join gang g on g.id = j.gang_id where j.pengepul_id = b.id) as gang,
    (select count(*)::int from v where v.pengepul_id = b.id) as tugas,
    (select count(v.tiba_pada)::int from v where v.pengepul_id = b.id) as datang,
    (select count(*)::int from v where v.pengepul_tetap_id = b.id and v.pengepul_id <> b.id) as digantikan,
    (select round(avg(extract(epoch from (v.tiba_pada - ((v.tanggal + v.jam) at time zone 'Asia/Jakarta'))) / 60))::int from v where v.pengepul_id = b.id and v.tiba_pada is not null) as menit,
    (select coalesce(sum(i.berat_kg), 0)::float8 from v join setoran s on s.kunjungan_id = v.id join setoran_item i on i.setoran_id = s.id where s.pengepul_id = b.id) as kg,
    (select count(*)::int from lewat l join v on v.id = l.kunjungan_id where v.pengepul_id = b.id) as lewat
  from profil b where b.peran = 'pengepul' order by b.nama`);

export interface CatatanKas { id: string; gang_id: string; jumlah: number; keperluan: string; dibuat: Date; diterima_pada: Date | null; warga: string | null; no_rumah: number | null }
export const kasWilayah = (p: Pengguna) => sebagai(p.id, (q) => q<CatatanKas>`
  select c.id, c.gang_id, c.jumlah, c.keperluan, c.dibuat, c.diterima_pada, w.nama as warga, w.no_rumah
  from kas_gang c left join setoran s on s.id = c.setoran_id left join profil w on w.id = s.warga_id order by c.dibuat desc limit 120`);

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

export interface BahanGang extends GangRt { petugas: { id: string; nama: string }[]; pengingat: string | null; kas: CatatanKas[] }
/** Semua yang dibutuhkan lembar pengaturan gang: petugas pilihan, teks pengingat, dan buku kasnya. */
export async function bahanGang(p: Pengguna, asal: string): Promise<BahanGang[]> {
  const gang = await daftarGang(p);
  const petugas = (await daftarPetugas(p)).filter((x) => x.aktif).map(({ id, nama }) => ({ id, nama }));
  const kas = await kasWilayah(p);
  const isi: BahanGang[] = [];
  for (const g of gang) {
    const i = await pengingatGang(p, g.id);
    isi.push({ ...g, petugas, kas: kas.filter((c) => c.gang_id === g.id), pengingat: i?.depan ? teksPengingat({ gang: g.nama, ...i.depan, harga: i.harga, alamat: asal, kode: g.kode }) : null });
  }
  return isi;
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
        k.pengepul_id <> k.pengepul_tetap_id as diganti, k.berhalangan_pada, k.konfirmasi_pada, k.alasan, k.tiba_pada, k.tiba_jarak_m, k.selesai_pada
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

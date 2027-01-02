import 'server-only';
import { sebagai } from '../db/index.ts';
import type { Pengguna } from '../sesi.ts';
import { tambahHari } from '../waktu.ts';
import { hargaPengepul, kunjunganGang, type Kunjungan } from './umum.ts';

export interface Tanda { kantong: number; jenis: string[]; bantu: boolean; titip: number | null; catatan: string }
export interface RingkasNota { id: string; nomor: string; total: number; berat: number; tanggal: string; dibuka: boolean; jenis: string; dilaporkan: boolean; disetujui: boolean }

const MINGGU_RIWAYAT = 8;

export async function berandaWarga(p: Pengguna) {
  return sebagai(p.id, async (q) => {
    const semua = await kunjunganGang(q, p.gang_id!, tambahHari(p.hariIni, -7 * MINGGU_RIWAYAT - 6), tambahHari(p.hariIni, 7));
    const depan: Kunjungan | null = semua.find((k) => k.tanggal >= p.hariIni) ?? null;
    const riwayat = semua.filter((k) => k.tanggal < p.hariIni || k.tiba_pada).slice(-MINGGU_RIWAYAT);
    const [gang] = await q<{ jumlah_rumah: number }>`select jumlah_rumah from gang where id = ${p.gang_id}`;
    const pengepulHarga = await q<{ id: string }>`select pengepul_id as id from jadwal where gang_id = ${p.gang_id}`;
    const harga = pengepulHarga[0] ? await hargaPengepul(q, pengepulHarga[0].id, p.sekarang) : [];
    const [tanda] = depan
      ? await q<Tanda>`select kantong, array_to_json(jenis_perkiraan) as jenis, bantu_angkat as bantu, titip_no as titip, catatan from tanda_ada where kunjungan_id = ${depan.id} and warga_id = ${p.id}`
      : [];
    const [menandai] = depan ? await q<{ n: number; antre: number }>`select jumlah_tanda(${depan.id}) as n, antrean_sebelum(${depan.id}) as antre` : [];
    const [lewat] = depan ? await q<{ alasan: string }>`select alasan from lewat where kunjungan_id = ${depan.id} and warga_id = ${p.id}` : [];
    const nota = await daftar(q, p.id, 3);
    return {
      depan, riwayat, harga: harga.filter((h) => h.per_kg !== null), tanda: tanda ?? null, menandai: menandai?.n ?? 0, antrean: menandai?.antre ?? 0, lewat: lewat?.alasan ?? null,
      jumlahRumah: gang?.jumlah_rumah ?? 0, nota, notaHariIni: nota.find((n) => n.tanggal === depan?.tanggal) ?? null,
    };
  });
}

const daftar = (q: Parameters<Parameters<typeof sebagai>[1]>[0], id: string, batas: number) => q<RingkasNota>`
  select s.id, s.nomor, s.total, k.tanggal::text, s.dibuka_pada is not null as dibuka, s.disetujui_pada is not null as disetujui,
    (select sum(i.berat_kg)::float8 from setoran_item i where i.setoran_id = s.id) as berat,
    (select string_agg(j.nama, ', ' order by j.urutan) from setoran_item i join jenis_barang j on j.id = i.jenis_id where i.setoran_id = s.id) as jenis,
    exists (select 1 from laporan l where l.setoran_id = s.id and l.selesai_pada is null) as dilaporkan
  from setoran s join kunjungan k on k.id = s.kunjungan_id where s.warga_id = ${id} order by k.tanggal desc limit ${batas}`;

export const daftarNota = (p: Pengguna) => sebagai(p.id, (q) => daftar(q, p.id, 60));

/** Setahun terakhir, yang terbaru di atas. */
export const riwayatGang = (p: Pengguna) =>
  sebagai(p.id, async (q) => (await kunjunganGang(q, p.gang_id!, tambahHari(p.hariIni, -365), p.hariIni)).reverse());

export const notaBelumDibuka = (p: Pengguna) =>
  sebagai(p.id, async (q) => (await q<{ n: number }>`select count(*)::int as n from setoran where dibuka_pada is null`)[0]?.n ?? 0);

export interface KeluarKas { id: string; jumlah: number; keperluan: string; dibuat: Date; diterima_pada: Date | null }
/** Halaman gang: saldo kas, pemakaiannya, sedekah sendiri, dan harga beli yang berlaku. */
export const isiGangWarga = (p: Pengguna) => sebagai(p.id, async (q) => {
  const [g] = await q<{ saldo: number; jumlah_rumah: number; kode: string }>`select saldo_kas(id) as saldo, jumlah_rumah, kode from gang where id = ${p.gang_id}`;
  const kas = await q<KeluarKas>`select id, jumlah, keperluan, dibuat, diterima_pada from kas_gang where gang_id = ${p.gang_id} order by dibuat desc limit 12`;
  const [j] = await q<{ id: string; nama: string }>`select b.id, b.nama from jadwal j join profil b on b.id = j.pengepul_id where j.gang_id = ${p.gang_id}`;
  const harga = j ? (await hargaPengepul(q, j.id, p.sekarang)).filter((h) => h.per_kg !== null) : [];
  return { saldo: g?.saldo ?? 0, kas, harga, pengepul: j?.nama ?? null };
});

import 'server-only';
import { sebagai, type Kueri } from '../db/index.ts';
import type { Pengguna } from '../sesi.ts';

export interface Kunjungan {
  id: string;
  gang_id: string;
  gang: string;
  tanggal: string;
  jam: string;
  pengepul_id: string;
  pengepul: string;
  pengepul_tetap: string;
  diganti: boolean;
  berhalangan_pada: Date | null;
  konfirmasi_pada: Date | null;
  /** Sebab berhalangan yang ditulis petugas. */
  alasan: string;
  tiba_pada: Date | null;
  tiba_jarak_m: number | null;
  selesai_pada: Date | null;
}

export interface Harga {
  id: string;
  nama: string;
  ikon: string;
  per_kg: number | null;
}

export interface ItemNota {
  nama: string;
  ikon: string;
  berat_kg: number;
  harga_per_kg: number;
  subtotal: number;
}

export interface Nota {
  id: string;
  nomor: string;
  total: number;
  berat: number;
  dibayar_pada: Date;
  dibuka_pada: Date | null;
  disetujui_pada: Date | null;
  tanggal: string;
  gang: string;
  no_rumah: number;
  warga: string;
  pengepul: string;
  kunjungan_id: string;
  laporan: { id: string; hal: string; isi: string; tanggapan: string | null; selesai: boolean } | null;
  sedekah: { jumlah: number; diterima: boolean } | null;
  item: ItemNota[];
}

/** Harga terbaru dari satu pengepul. Jenis yang belum diberi harga bernilai null. */
export const hargaPengepul = (q: Kueri, pengepulId: string, sekarang: Date) => q<Harga>`
  select j.id, j.nama, j.ikon, (select h.per_kg from harga h where h.jenis_id = j.id and h.pengepul_id = ${pengepulId}
    and h.berlaku_mulai <= ${sekarang}::timestamptz order by h.berlaku_mulai desc limit 1) as per_kg
  from jenis_barang j where j.aktif order by j.urutan, j.nama`;

export async function kunjunganGang(q: Kueri, gangId: string, dari: string, sampai: string) {
  return q<Kunjungan>`select k.id, k.gang_id, g.nama as gang, k.tanggal::text, k.jam::text, k.pengepul_id, p.nama as pengepul,
      t.nama as pengepul_tetap, k.pengepul_id <> k.pengepul_tetap_id as diganti, k.berhalangan_pada, k.konfirmasi_pada, k.alasan, k.tiba_pada, k.tiba_jarak_m, k.selesai_pada
    from kunjungan k join gang g on g.id = k.gang_id join profil p on p.id = k.pengepul_id join profil t on t.id = k.pengepul_tetap_id
    where k.gang_id = ${gangId} and k.tanggal between ${dari}::date and ${sampai}::date order by k.tanggal`;
}

/** Satu nota lengkap dengan rinciannya. RLS memastikan hanya pihak yang berhak yang mendapat hasil. */
export async function bacaNota(p: Pengguna, id: string): Promise<Nota | null> {
  return sebagai(p.id, async (q) => {
    const [n] = await q<Omit<Nota, 'item'>>`
      select s.id, s.nomor, s.total, s.dibayar_pada, s.dibuka_pada, s.disetujui_pada, k.tanggal::text, g.nama as gang, w.no_rumah, w.nama as warga,
        b.nama as pengepul, k.id as kunjungan_id,
        (select sum(i.berat_kg)::float8 from setoran_item i where i.setoran_id = s.id) as berat,
        (select json_build_object('id', l.id, 'hal', l.hal, 'isi', l.isi, 'tanggapan', l.tanggapan, 'selesai', l.selesai_pada is not null)
           from laporan l where l.setoran_id = s.id) as laporan,
        (select json_build_object('jumlah', c.jumlah, 'diterima', c.diterima_pada is not null) from kas_gang c where c.setoran_id = s.id) as sedekah
      from setoran s join kunjungan k on k.id = s.kunjungan_id join gang g on g.id = k.gang_id
        join profil w on w.id = s.warga_id join profil b on b.id = s.pengepul_id
      where s.id = ${id}`;
    if (!n) return null;
    const item = await q<ItemNota>`select j.nama, j.ikon, i.berat_kg::float8, i.harga_per_kg, i.subtotal
      from setoran_item i join jenis_barang j on j.id = i.jenis_id where i.setoran_id = ${id} order by j.urutan`;
    return { ...n, item };
  });
}

export interface Pengumuman { id: string; isi: string; gang: string | null; sampai: string }
export const pengumumanAktif = (p: Pengguna) => sebagai(p.id, (q) => q<Pengumuman>`
  select u.id, u.isi, g.nama as gang, u.sampai::text from pengumuman u left join gang g on g.id = u.gang_id
  where u.sampai >= ${p.hariIni}::date order by u.dibuat desc limit 5`);

/** Menjaga parameter alamat: selain UUID langsung dianggap tidak ada. */
export const uuidSah = (s: string): boolean => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);

import 'server-only';
import type { GangArena, RumahArena, RuteArena, StatusTitik } from '../arena.ts';
import { sebagai, type Kueri } from '../db/index.ts';
import { tautanPeta } from '../jarak.ts';
import { bacaStatus } from '../kunjungan.ts';
import type { Pengguna } from '../sesi.ts';
import { jamIndo } from '../waktu.ts';

interface BarisGang { id: string; nama: string; jumlah_rumah: number; lat: number | null; lng: number | null }
interface BarisTitik {
  id: string; gang_id: string; gang: string; tanggal: string; jam: string; pengepul_id: string; pengepul: string;
  berhalangan_pada: Date | null; konfirmasi_pada: Date | null; tiba_pada: Date | null; selesai_pada: Date | null;
  rumah: number; kantong: number; sudah: number; lat: number | null; lng: number | null;
}
interface BarisRumah { gang_id: string; no_rumah: number; kantong: number | null; ditimbang: boolean; dilewati: boolean }

const semuaGang = (q: Kueri) => q<BarisGang>`select id, nama, jumlah_rumah, lat, lng from gang order by urutan, nama`;

export const statusTitik = (k: { tanggal: string; berhalangan_pada: Date | null; tiba_pada: Date | null; selesai_pada: Date | null }, sekarang: Date): StatusTitik => {
  const s = bacaStatus(k, sekarang);
  return s === 'selesai' || s === 'tiba' || s === 'tidak_datang' ? s : k.berhalangan_pada ? 'berhalangan' : 'menunggu';
};

const statusRumah = (r: BarisRumah): RumahArena['status'] => (r.ditimbang ? 'selesai' : r.dilewati ? 'lewat' : r.kantong ? 'menandai' : 'terdaftar');

const ringkasan = (k: BarisTitik, s: StatusTitik) =>
  s === 'selesai' ? `${k.sudah} rumah ditimbang`
    : s === 'tiba' ? `${k.sudah} dari ${Math.max(k.rumah, k.sudah)} rumah ditimbang`
      : k.rumah ? `${k.rumah} rumah, ${k.kantong} kantong` : 'Belum ada tanda, tetap didatangi';

/**
 * Denah rute satu hari untuk pengepul (rutenya sendiri) atau pengelola (semua petugas).
 * Urutannya mengikuti jam jemput, karena jam itulah yang dijanjikan ke warga.
 */
export async function arenaHari(p: Pengguna, tanggal: string, tautan: (kunjunganId: string) => string | undefined): Promise<{ gang: GangArena[]; rute: RuteArena[] }> {
  return sebagai(p.id, async (q) => {
    const gang = await semuaGang(q);
    const titik = await q<BarisTitik>`
      select k.id, k.gang_id, g.nama as gang, k.tanggal::text, k.jam::text, k.pengepul_id, b.nama as pengepul, k.berhalangan_pada, k.konfirmasi_pada,
        k.tiba_pada, k.selesai_pada, g.lat, g.lng,
        (select count(*)::int from tanda_ada a where a.kunjungan_id = k.id and a.kantong > 0) as rumah,
        (select coalesce(sum(a.kantong), 0)::int from tanda_ada a where a.kunjungan_id = k.id) as kantong,
        (select count(*)::int from setoran s where s.kunjungan_id = k.id) as sudah
      from kunjungan k join gang g on g.id = k.gang_id join profil b on b.id = k.pengepul_id
      where k.tanggal = ${tanggal}::date and (${p.peran}::text = 'pengelola' or k.pengepul_id = ${p.id}) order by k.jam, g.urutan`;
    const rumah = await q<BarisRumah>`
      select w.gang_id, w.no_rumah, a.kantong, s.id is not null as ditimbang, l.id is not null as dilewati
      from kunjungan k join profil w on w.gang_id = k.gang_id and w.peran = 'warga'
        left join tanda_ada a on a.warga_id = w.id and a.kunjungan_id = k.id
        left join setoran s on s.warga_id = w.id and s.kunjungan_id = k.id
        left join lewat l on l.warga_id = w.id and l.kunjungan_id = k.id
      where k.tanggal = ${tanggal}::date and (w.aktif or s.id is not null) and (${p.peran}::text = 'pengelola' or k.pengepul_id = ${p.id})`;
    const perGang = new Map<string, RumahArena[]>();
    for (const r of rumah) {
      const isi = perGang.get(r.gang_id) ?? [];
      isi.push({ no: r.no_rumah, status: statusRumah(r) });
      perGang.set(r.gang_id, isi);
    }
    const rute = new Map<string, RuteArena>();
    for (const k of titik) {
      const s = statusTitik(k, p.sekarang);
      const r = rute.get(k.pengepul_id) ?? { id: k.pengepul_id, nama: k.pengepul, titik: [] };
      r.titik.push({ gang: k.gang_id, kunjungan: k.id, nama: k.gang, jam: jamIndo(k.jam), status: s, ringkas: ringkasan(k, s), ke: tautan(k.id), peta: tautanPeta(k) });
      rute.set(k.pengepul_id, r);
    }
    return { gang: gang.map((g) => ({ id: g.id, nama: g.nama, jumlah: g.jumlah_rumah, rumah: perGang.get(g.id) ?? [] })), rute: [...rute.values()] };
  });
}

/** Denah untuk warga: posisi petugas dan rumahnya sendiri. Tidak ada satu pun data rumah tetangga. */
export async function arenaWarga(p: Pengguna, kunjunganId: string, tanggal: string, pengepul: string, rumahSaya: RumahArena['status']): Promise<{ gang: GangArena[]; rute: RuteArena[] }> {
  return sebagai(p.id, async (q) => {
    const gang = await semuaGang(q);
    const nama = new Map(gang.map((g) => [g.id, g.nama]));
    const titik = await q<{ gang_id: string; jam: string; tiba_pada: Date | null; selesai_pada: Date | null }>`
      select gang_id, jam::text, tiba_pada, selesai_pada from rute_kunjungan(${kunjunganId})`;
    return {
      gang: gang.map((g) => ({ id: g.id, nama: g.nama, jumlah: g.jumlah_rumah, rumah: g.id === p.gang_id && p.no_rumah ? [{ no: p.no_rumah, status: rumahSaya, saya: true }] : [] })),
      rute: [{
        id: 'petugas', nama: pengepul,
        titik: titik.map((t) => {
          const s = statusTitik({ tanggal, berhalangan_pada: null, tiba_pada: t.tiba_pada, selesai_pada: t.selesai_pada }, p.sekarang);
          const milik = t.gang_id === p.gang_id;
          return {
            gang: t.gang_id, kunjungan: t.gang_id, nama: nama.get(t.gang_id) ?? 'Gang', jam: jamIndo(t.jam), status: s,
            ringkas: s === 'selesai' ? 'Sudah selesai' : s === 'tiba' ? `${pengepul} sedang di sini` : milik ? 'Gangmu' : 'Dikunjungi di rute yang sama',
          };
        }),
      }],
    };
  });
}

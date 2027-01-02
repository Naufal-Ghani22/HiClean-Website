import { beforeAll, describe, expect, it } from 'vitest';
import { sebagai, sistem } from '../lib/db/index.ts';
import { tanamContoh, waktuMulai, type HasilBenih } from '../lib/contoh/benih.ts';
import { hapusRuang } from '../lib/contoh/ruang.ts';
import { waktuWib } from '../lib/waktu.ts';
import { dbUji } from './bantu.ts';

const ASLI = new Date('2027-01-01T05:00:00Z');
let a: HasilBenih;
let b: HasilBenih;
const { rabu } = waktuMulai(ASLI);

beforeAll(async () => {
  await dbUji();
  a = await sistem((q) => tanamContoh(q, ASLI));
  b = await sistem((q) => tanamContoh(q, ASLI));
});

const kunjunganMelati = (id: string) =>
  sistem(async (q) => (await q<{ id: string }>`select k.id from kunjungan k join gang g on g.id = k.gang_id
    where g.wilayah_id = ${id} and g.nama = 'Gang Melati' and k.tanggal = ${rabu}::date`)[0]!.id);
const ratna = () =>
  sistem(async (q) => (await q<{ id: string }>`select id from profil where wilayah_id = ${a.wilayahId} and nama = 'Bu Ratna'`)[0]!.id);

describe('hak akses per baris', () => {
  it('warga hanya melihat nota miliknya', async () => {
    const baris = await sebagai(a.orang.warga, (q) => q<{ warga_id: string }>`select warga_id from setoran`);
    expect(baris.length).toBeGreaterThan(3);
    expect(new Set(baris.map((x) => x.warga_id))).toEqual(new Set([a.orang.warga]));
  });
  it('warga tidak melihat nama atau tanda tetangga, hanya jumlahnya', async () => {
    const k = await kunjunganMelati(a.wilayahId);
    await sebagai(a.orang.warga, async (q) => {
      expect((await q`select 1 from profil where peran = 'warga'`).length).toBe(1);
      expect((await q`select 1 from tanda_ada`).length).toBe(0);
      expect((await q<{ n: number }>`select jumlah_tanda(${k}) as n`)[0]!.n).toBe(2);
    });
  });
  it('wilayah lain tidak terlihat oleh siapa pun', async () => {
    for (const id of Object.values(a.orang)) {
      const n = await sebagai(id, (q) => q`select 1 from gang where wilayah_id = ${b.wilayahId}`);
      expect(n.length).toBe(0);
    }
    const k = await kunjunganMelati(b.wilayahId);
    expect((await sebagai(a.orang.pengelola, (q) => q`update kunjungan set berhalangan_pada = now() where id = ${k} returning id`)).length).toBe(0);
  });
  it('tabel akun dan sesi tertutup', async () => {
    await expect(sebagai(a.orang.pengelola, (q) => q`select * from akun`)).rejects.toThrow(/permission denied/);
    await expect(sebagai(a.orang.pengelola, (q) => q`select * from sesi`)).rejects.toThrow(/permission denied/);
  });
  it('tidak ada yang bisa menghapus riwayat kedatangan', async () => {
    for (const id of Object.values(a.orang)) {
      await expect(sebagai(id, (q) => q`delete from kunjungan`)).rejects.toThrow(/permission denied/);
    }
  });
  it('warga tidak bisa mengubah uang di notanya', async () => {
    expect((await sebagai(a.orang.warga, (q) => q`update setoran set total = total + 1000 returning id`)).length).toBe(0);
  });
});

describe('penjaga di basis data', () => {
  it('menolak tiba di tanggal lain, setoran sebelum tiba, dan total yang tidak cocok', async () => {
    const k = await kunjunganMelati(a.wilayahId);
    const warga = await ratna();
    const p = a.orang.pengepul;
    const simpan = (total: number) => sebagai(p, async (q) => {
      const s = (await q<{ id: string }>`insert into setoran (kunjungan_id, warga_id, pengepul_id, nomor, total, dibayar_pada)
        values (${k}, ${warga}, ${p}, 'uji', ${total}, ${waktuWib(rabu, '07:10')}) returning id`)[0]!;
      const j = (await q<{ id: string }>`select id from jenis_barang where nama = 'Besi'`)[0]!;
      await q`insert into setoran_item (setoran_id, jenis_id, berat_kg, harga_per_kg) values (${s.id}, ${j.id}, 1.5, 4000)`;
    });
    await expect(simpan(6000)).rejects.toMatchObject({ code: 'HC005' });
    await expect(sebagai(p, (q) => q`update kunjungan set tiba_pada = ${waktuWib('2027-01-05', '07:00')} where id = ${k}`)).rejects.toMatchObject({ code: 'HC002' });
    await expect(sebagai(a.orang.pengelola, (q) => q`update kunjungan set tiba_pada = ${waktuWib(rabu, '07:00')} where id = ${k}`)).rejects.toMatchObject({ code: 'HC010' });
    await sebagai(p, (q) => q`update kunjungan set tiba_pada = ${waktuWib(rabu, '07:02')} where id = ${k}`);
    await expect(simpan(9999)).rejects.toMatchObject({ code: 'HC008' });
    await simpan(6000);
    await expect(simpan(6000)).rejects.toThrow(/duplicate key/);
    await expect(sebagai(p, (q) => q`update kunjungan set tiba_pada = ${waktuWib(rabu, '06:00')} where id = ${k}`)).rejects.toMatchObject({ code: 'HC001' });
  });
});

describe('kas, rumah dilewati, dan pengumuman', () => {
  const gang = (wilayah: string, nama: string) => sistem(async (q) => (await q<{ id: string }>`select id from gang where wilayah_id = ${wilayah} and nama = ${nama}`)[0]!.id);
  const kunjungan = (nama: string) => sistem(async (q) => (await q<{ id: string }>`select k.id from kunjungan k join gang g on g.id = k.gang_id
    where g.wilayah_id = ${a.wilayahId} and g.nama = ${nama} and k.tanggal >= ${rabu}::date order by k.tanggal limit 1`)[0]!.id);
  const kini = waktuWib(rabu, '07:20');

  it('warga hanya melihat sedekahnya sendiri dan pengeluaran gangnya', async () => {
    const asing = await sebagai(a.orang.warga, (q) => q`select 1 from kas_gang c where jumlah > 0
      and not exists (select 1 from setoran s where s.id = c.setoran_id and s.warga_id = ${a.orang.warga})`);
    expect(asing.length).toBe(0);
    expect((await sebagai(a.orang.warga, (q) => q`select 1 from kas_gang where jumlah < 0`)).length).toBeGreaterThan(0);
    expect((await sebagai(a.orang.pengepul, (q) => q`select 1 from kas_gang`)).length).toBe(0);
  });
  it('kas tidak bisa minus, dan sedekah tidak bisa melebihi notanya', async () => {
    const g = await gang(a.wilayahId, 'Gang Melati');
    await expect(sebagai(a.orang.pengelola, (q) => q`insert into kas_gang (gang_id, jumlah, keperluan, dibuat, diterima_pada) values (${g}, -9000000, 'Uji coba', ${kini}, ${kini})`)).rejects.toMatchObject({ code: 'HC013' });
    const [nota] = await sebagai(a.orang.warga, (q) => q<{ id: string; total: number }>`select id, total from setoran s where not exists (select 1 from kas_gang c where c.setoran_id = s.id) limit 1`);
    await expect(sebagai(a.orang.warga, (q) => q`insert into kas_gang (gang_id, setoran_id, jumlah, dibuat) values (${g}, ${nota!.id}, ${nota!.total + 1}, ${kini})`)).rejects.toMatchObject({ code: 'HC011' });
    const lain = await gang(b.wilayahId, 'Gang Melati');
    expect((await sebagai(a.orang.pengelola, (q) => q<{ n: number }>`select saldo_kas(${lain}) as n`))[0]!.n).toBe(0);
  });
  it('rumah hanya bisa dilewati oleh petugas yang sudah tiba, dan belum ditimbang', async () => {
    const k = await kunjunganMelati(a.wilayahId);
    const lewati = (oleh: string, kunj: string, warga: string) => sebagai(oleh, (q) => q`insert into lewat (kunjungan_id, warga_id, alasan, dibuat) values (${kunj}, ${warga}, 'Tidak ada orang', ${kini})`);
    await expect(lewati(a.orang.pengepul, k, await ratna())).rejects.toMatchObject({ code: 'HC015' });
    const diKenanga = await sistem(async (q) => (await q<{ id: string }>`select p.id from profil p join gang g on g.id = p.gang_id where g.wilayah_id = ${a.wilayahId} and g.nama = 'Gang Kenanga' limit 1`)[0]!.id);
    await expect(lewati(a.orang.pengepul, await kunjungan('Gang Kenanga'), diKenanga)).rejects.toMatchObject({ code: 'HC014' });
    await expect(lewati(a.orang.warga, k, a.orang.warga)).rejects.toThrow(/row-level security/);
    await lewati(a.orang.pengepul, k, a.orang.warga);
    expect((await sebagai(a.orang.warga, (q) => q`select 1 from lewat where kunjungan_id = ${k}`)).length).toBe(1);
  });
  it('urutan rute terbuka untuk warga gangnya saja', async () => {
    const melati = await kunjunganMelati(a.wilayahId);
    expect((await sebagai(a.orang.warga, (q) => q`select * from rute_kunjungan(${melati})`)).length).toBe(3);
    const mawar = await kunjungan('Gang Mawar');
    expect((await sebagai(a.orang.warga, (q) => q`select * from rute_kunjungan(${mawar})`)).length).toBe(0);
  });
  it('nota tetangga tidak bisa disetujui', async () => {
    const tetangga = await ratna();
    const nota = await sistem(async (q) => (await q<{ id: string }>`select id from setoran where warga_id = ${tetangga} limit 1`)[0]!.id);
    expect((await sebagai(a.orang.warga, (q) => q<{ ya: boolean }>`select setujui_nota(${nota}, ${kini}) as ya`))[0]!.ya).toBe(false);
  });
  it('pengumuman hanya ditulis pengelola, dan permintaan kerja sama tidak terbaca siapa pun', async () => {
    await expect(sebagai(a.orang.warga, (q) => q`insert into pengumuman (wilayah_id, isi, dibuat, sampai) values (${a.wilayahId}, 'Uji pengumuman', ${kini}, ${rabu}::date)`)).rejects.toThrow(/row-level security/);
    expect((await sebagai(a.orang.pengelola, (q) => q`select 1 from pengumuman where wilayah_id = ${b.wilayahId}`)).length).toBe(0);
    for (const id of Object.values(a.orang)) await expect(sebagai(id, (q) => q`select * from permintaan_kerja_sama`)).rejects.toThrow(/permission denied/);
  });
});

describe('ruang contoh', () => {
  it('punya riwayat delapan minggu dengan satu minggu tidak datang dan satu minggu diganti', async () => {
    const baris = await sebagai(a.orang.warga, (q) => q<{ tanggal: string; datang: boolean; diganti: boolean }>`
      select tanggal::text, tiba_pada is not null as datang, pengepul_id <> pengepul_tetap_id as diganti
      from kunjungan where tanggal < ${rabu}::date order by tanggal`);
    expect(baris.length).toBe(8);
    expect(baris.filter((x) => !x.datang).length).toBe(1);
    expect(baris.filter((x) => x.diganti).length).toBe(1);
  });
  it('bisa dihapus bersih tanpa menyentuh ruang lain', async () => {
    await sistem((q) => hapusRuang(q, b.wilayahId));
    const sisa = await sistem((q) => q<{ w: number; s: number }>`select (select count(*)::int from wilayah) as w,
      (select count(*)::int from setoran s join profil p on p.id = s.warga_id where p.wilayah_id <> ${a.wilayahId}) as s`);
    expect(sisa[0]).toEqual({ w: 1, s: 0 });
  });
});

import { describe, expect, it } from 'vitest';
import { diJalur, posisiKini, susunJalur, tataGang, tengahJalan, titikUtama, UKURAN, type GangArena, type TitikArena } from '../lib/arena.ts';
import { jarakMeter, sebutJarak, tautanPeta } from '../lib/jarak.ts';

const gang: GangArena[] = [
  { id: 'a', nama: 'Gang A', jumlah: 14, rumah: [{ no: 3, status: 'selesai' }, { no: 7, status: 'menandai' }] },
  { id: 'b', nama: 'Gang B', jumlah: 12, rumah: [] },
  { id: 'c', nama: 'Gang C', jumlah: 60, rumah: [] },
  { id: 'd', nama: 'Gang D', jumlah: 2, rumah: [] },
];
const titik = (status: TitikArena['status'][]): TitikArena[] => status.map((s, i) => ({ gang: 'abcd'[i]!, kunjungan: String(i), nama: '', jam: '07.00', status: s, ringkas: '' }));

describe('denah rute', () => {
  const tata = tataGang(gang);
  const semua = [...tata.gang.values()].flatMap((g) => g.rumah);
  it('menggambar semua rumah tanpa ada yang bertumpuk atau berdiri di jalan', () => {
    expect(semua.length).toBe(88);
    const petak = UKURAN.rumah;
    semua.forEach((r, i) => {
      expect(Math.abs(r.x - tengahJalan(r.y))).toBeGreaterThan(UKURAN.jalanUtama / 2 + petak / 2);
      for (const l of semua.slice(i + 1)) expect(Math.abs(r.x - l.x) >= petak || Math.abs(r.y - l.y) >= petak).toBe(true);
    });
  });
  it('menaruh nomor ganjil dan genap berseberangan', () => {
    const a = tata.gang.get('a')!;
    expect(a.rumah.filter((r) => r.no % 2).every((r) => r.y < a.y)).toBe(true);
    expect(a.rumah.filter((r) => r.no % 2 === 0).every((r) => r.y > a.y)).toBe(true);
  });
  it('lintasannya urut dan posisi petugas mengikuti catatan kunjungan', () => {
    const j = susunJalur(tata, ['a', 'b', 'd']);
    expect(j.henti.map((h) => h.gang)).toEqual(['a', 'b', 'd']);
    expect(j.panjang.every((p, i) => i === 0 || p > j.panjang[i - 1]!)).toBe(true);
    expect(posisiKini(tata, j, titik(['menunggu', 'menunggu']))).toBe(0);
    const tiba = posisiKini(tata, j, titik(['tiba', 'menunggu']));
    expect(diJalur(j, tiba).x).toBeCloseTo(tata.gang.get('a')!.rumah[6]!.x, 1);
    expect(posisiKini(tata, j, titik(['selesai', 'menunggu']))).toBe(j.henti[0]!.keluar);
  });
  it('memilih perhentian yang sedang berjalan lebih dulu', () => {
    expect(titikUtama(titik(['selesai', 'tiba', 'menunggu']))).toBe(1);
    expect(titikUtama(titik(['selesai', 'berhalangan', 'menunggu']))).toBe(2);
    expect(titikUtama(titik(['selesai', 'selesai']))).toBe(1);
  });
});

describe('jarak ke titik gang', () => {
  it('menghitung jarak lurus dan menyebutnya dengan satuan yang pas', () => {
    expect(jarakMeter({ lat: -7.45, lng: 112.65 }, { lat: -7.45, lng: 112.65 })).toBe(0);
    expect(jarakMeter({ lat: 0, lng: 0 }, { lat: 0, lng: 0.001 })).toBe(111);
    expect([sebutJarak(24), sebutJarak(1340)]).toEqual(['24 m', '1,3 km']);
  });
  it('tautan navigasi hanya ada kalau titiknya tersimpan', () => {
    expect(tautanPeta({ lat: null, lng: null })).toBeUndefined();
    expect(tautanPeta({ lat: -7.45, lng: 112.65 })).toContain('destination=-7.45,112.65');
  });
});

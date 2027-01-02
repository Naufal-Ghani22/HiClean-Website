import { describe, expect, it } from 'vitest';
import { bacaBerat, kg, rupiah, subtotal } from '../lib/angka.ts';
import { bacaStatus, masihBisaMenandai } from '../lib/kunjungan.ts';
import { batasTanda, berikutnya, hariKe, hariTanggal, jamIndo, namaPilihan, sebutHari, sekarangContoh, tambahHari, tanggalWib, waktuWib } from '../lib/waktu.ts';

describe('uang dan berat', () => {
  it('menghitung nota contoh di proposal: 4 + 1,5 + 2 kg = Rp17.000', () => {
    expect(subtotal(4, 1500) + subtotal(1.5, 2000) + subtotal(2, 4000)).toBe(17000);
    expect(rupiah(17000)).toBe('Rp17.000');
    expect(kg(7.5)).toBe('7,5 kg');
  });
  it('tidak meninggalkan sisa pecahan biner', () => {
    expect(subtotal(1.15, 1000)).toBe(1150);
    expect(subtotal(0.35, 1500)).toBe(525);
    expect(subtotal(2.05, 1210)).toBe(2481);
  });
  it('membaca ketikan berat dengan koma atau titik', () => {
    expect(bacaBerat('1,5')).toBe(1.5);
    expect(bacaBerat(' 2.25 ')).toBe(2.25);
    for (const salah of ['', '0', '-1', 'abc', '1,234', '501', '1e3']) expect(bacaBerat(salah)).toBeNull();
  });
});

describe('waktu WIB', () => {
  it('memakai tanggal WIB walaupun server memakai UTC', () => {
    expect(tanggalWib(new Date('2027-01-05T17:30:00Z'))).toBe('2027-01-06');
    expect(jamIndo(new Date('2027-01-06T00:05:00Z'))).toBe('07.05');
  });
  it('mencari hari jemput berikutnya', () => {
    expect(hariKe('2027-01-06')).toBe(3);
    expect(berikutnya('2027-01-06', 3)).toBe('2027-01-06');
    expect(berikutnya('2027-01-07', 3)).toBe('2027-01-13');
    expect(tambahHari('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('menyebut hari seperti orang bicara', () => {
    expect(sebutHari('2027-01-06', '2027-01-05')).toBe('besok');
    expect(sebutHari('2027-01-06', '2027-01-06')).toBe('hari ini');
    expect(sebutHari('2027-01-09', '2027-01-06')).toBe('Sabtu');
    expect(hariTanggal('2027-01-06')).toBe('Rabu, 6 Januari');
    expect(namaPilihan('2027-01-06', '2027-01-05')).toBe('Besok');
    expect(namaPilihan('2027-01-09', '2027-01-05')).toBe('Sab, 9 Jan');
    expect(namaPilihan('2027-01-02', '2027-01-05')).toBe('Sab, 2 Jan');
  });
  it('menutup tanda pukul 20.00 malam sebelumnya', () => {
    expect(batasTanda('2027-01-06').toISOString()).toBe('2027-01-05T13:00:00.000Z');
    expect(masihBisaMenandai('2027-01-06', waktuWib('2027-01-05', '19:59'))).toBe(true);
    expect(masihBisaMenandai('2027-01-06', waktuWib('2027-01-05', '20:00'))).toBe(false);
  });
  it('jam tiruan berhenti setelah tiga jam', () => {
    const t = new Date('2027-01-05T09:00:00Z');
    const disetel = new Date('2027-02-01T00:00:00Z');
    expect(sekarangContoh(t, disetel, new Date('2027-02-01T00:10:00Z')).toISOString()).toBe('2027-01-05T09:10:00.000Z');
    expect(sekarangContoh(t, disetel, new Date('2027-02-09T00:00:00Z')).toISOString()).toBe('2027-01-05T12:00:00.000Z');
  });
});

describe('status kunjungan', () => {
  const k = { tanggal: '2027-01-06', tiba_pada: null, selesai_pada: null };
  const tiba = waktuWib('2027-01-06', '07:02');
  it('dibaca dari fakta, termasuk saat pengepul tidak datang', () => {
    expect(bacaStatus(k, waktuWib('2027-01-05'))).toBe('terjadwal');
    expect(bacaStatus(k, waktuWib('2027-01-06', '23:59'))).toBe('hari_ini');
    expect(bacaStatus(k, waktuWib('2027-01-07'))).toBe('tidak_datang');
    expect(bacaStatus({ ...k, tiba_pada: tiba }, waktuWib('2027-01-06', '07:30'))).toBe('tiba');
    expect(bacaStatus({ ...k, tiba_pada: tiba }, waktuWib('2027-01-08'))).toBe('selesai');
  });
});

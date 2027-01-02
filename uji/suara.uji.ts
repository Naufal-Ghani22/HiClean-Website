import { describe, expect, it } from 'vitest';
import { beratDariSuara, jenisDariSuara, kantongDariSuara } from '../lib/suara.ts';

const daftar = [{ id: 'k', nama: 'Kardus' }, { id: 'b', nama: 'Botol plastik' }, { id: 'f', nama: 'Besi' }];

describe('membaca ucapan', () => {
  it('mengenali jumlah kantong dari angka maupun kata', () => {
    expect(['ada dua kantong', '3 kantong kardus', 'dua belas kantong', 'sekantong saja', 'ada kardus', 'lima puluh kantong'].map(kantongDariSuara)).toEqual([2, 3, 12, 1, null, 20]);
  });
  it('mengenali jenis barang yang disebut', () => {
    expect(jenisDariSuara('dua kantong isinya kardus sama botol', daftar)).toEqual(['k', 'b']);
    expect(jenisDariSuara('dua kantong', daftar)).toEqual([]);
  });
  it('memasangkan berat dengan barangnya', () => {
    expect(beratDariSuara('kardus 3,5 besi dua', daftar)).toEqual({ k: 3.5, f: 2 });
    expect(beratDariSuara('Kardus tiga setengah kilo, botol plastik nol koma delapan.', daftar)).toEqual({ k: 3.5, b: 0.8 });
    expect(beratDariSuara('tiga kilo', daftar)).toEqual({});
  });
});

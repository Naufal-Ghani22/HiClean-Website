/** Membaca ucapan Indonesia menjadi isian: jumlah kantong, jenis barang, dan berat timbangan. */
const SATUAN: Record<string, number> = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, sekantong: 1, sekilo: 1 };

const pecah = (teks: string): string[] => teks.toLowerCase().replace(/[.,](?!\d)/g, ' ').split(/[^a-z0-9.,]+/).filter(Boolean);

/** Satu angka mulai dari kata ke-i: '3,5', 'dua belas', 'tiga setengah', 'dua koma lima'. */
function bacaAngka(kata: string[], i: number): { nilai: number; habis: number } | null {
  const k = kata[i]!;
  let n: number;
  let j = i + 1;
  if (/^\d+([.,]\d+)?$/.test(k)) n = Number(k.replace(',', '.'));
  else if (k === 'setengah') return { nilai: 0.5, habis: j };
  else if (k in SATUAN) {
    n = SATUAN[k]!;
    if (kata[j] === 'belas') { n += 10; j++; }
    else if (kata[j] === 'puluh') { n *= 10; j++; if (kata[j]! in SATUAN && SATUAN[kata[j]!]! < 10) { n += SATUAN[kata[j]!]!; j++; } }
  } else return null;
  if (kata[j] === 'koma' && kata[j + 1] !== undefined) {
    const b = /^\d+$/.test(kata[j + 1]!) ? kata[j + 1]! : SATUAN[kata[j + 1]!]?.toString();
    if (b) { n = Number(`${n}.${b}`); j += 2; }
  } else if (kata[j] === 'setengah') { n += 0.5; j++; }
  return { nilai: n, habis: j };
}

export function kantongDariSuara(teks: string): number | null {
  const kata = pecah(teks);
  for (let i = 0; i < kata.length; i++) {
    const a = bacaAngka(kata, i);
    if (a && a.nilai >= 1) return Math.min(20, Math.round(a.nilai));
  }
  return null;
}

const cocok = (kata: string, nama: string) => kata.length > 2 && nama.toLowerCase().split(/\s+/).includes(kata);

export const jenisDariSuara = (teks: string, daftar: { id: string; nama: string }[]): string[] => {
  const kata = pecah(teks);
  return daftar.filter((d) => kata.some((k) => cocok(k, d.nama))).map((d) => d.id);
};

/** 'kardus tiga setengah, besi 2' menjadi berat per jenis. Angka tanpa nama barang diabaikan. */
export function beratDariSuara(teks: string, daftar: { id: string; nama: string }[]): Record<string, number> {
  const kata = pecah(teks);
  const hasil: Record<string, number> = {};
  let kini: string | null = null;
  for (let i = 0; i < kata.length; i++) {
    const d = daftar.find((x) => cocok(kata[i]!, x.nama));
    if (d) { kini = d.id; continue; }
    const a = bacaAngka(kata, i);
    if (a && kini) { hasil[kini] = a.nilai; kini = null; i = a.habis - 1; }
  }
  return hasil;
}

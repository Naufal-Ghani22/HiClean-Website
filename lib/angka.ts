const BULAT = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const DESIMAL = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });

/** 'Rp17.000' */
export const rupiah = (n: number): string => `Rp${BULAT.format(n)}`;
/** '7,5' */
export const angka = (n: number): string => DESIMAL.format(n);
/** '7,5 kg' */
export const kg = (n: number): string => `${DESIMAL.format(n)} kg`;

/** Subtotal satu jenis. Dibulatkan ke rupiah, sama dengan kolom subtotal di basis data. */
export function subtotal(beratKg: number, hargaPerKg: number): number {
  // Berat disimpan dua desimal, jadi dihitung dalam bilangan bulat supaya tidak ada sisa pecahan biner.
  return Math.round((Math.round(beratKg * 100) * hargaPerKg) / 100);
}

/** Membaca ketikan berat: '1,5', '1.5', atau ' 2 '. Mengembalikan null kalau tidak masuk akal. */
export function bacaBerat(teks: string): number | null {
  const bersih = teks.trim().replace(',', '.');
  if (!/^\d{1,3}(\.\d{0,2})?$/.test(bersih)) return null;
  const n = Number(bersih);
  return n > 0 && n <= 500 ? n : null;
}

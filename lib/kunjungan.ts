import { batasTanda, tanggalWib } from './waktu.ts';

export type Peran = 'warga' | 'pengepul' | 'pengelola';
export type StatusKunjungan = 'terjadwal' | 'hari_ini' | 'tiba' | 'selesai' | 'tidak_datang';

export interface FaktaKunjungan {
  tanggal: string;
  tiba_pada: Date | null;
  selesai_pada: Date | null;
}

/**
 * Status tidak disimpan di basis data, tetapi dibaca dari fakta. Kunjungan yang harinya sudah lewat
 * tanpa catatan tiba otomatis terbaca "tidak datang", jadi tidak ada yang bisa menyembunyikannya.
 */
export function bacaStatus(k: FaktaKunjungan, sekarang: Date): StatusKunjungan {
  if (k.selesai_pada) return 'selesai';
  const hariIni = tanggalWib(sekarang);
  if (k.tiba_pada) return k.tanggal < hariIni ? 'selesai' : 'tiba';
  if (k.tanggal < hariIni) return 'tidak_datang';
  return k.tanggal === hariIni ? 'hari_ini' : 'terjadwal';
}

export const masihBisaMenandai = (tanggal: string, sekarang: Date): boolean => sekarang < batasTanda(tanggal);

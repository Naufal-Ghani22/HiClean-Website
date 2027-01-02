export interface EkonomiOfftake {
  estimasiJualOfftakerRp: number;
  marginEkosistemRp: number;
  marginBersihPengepulRp: number;
}

/** Menghitung proyeksi penyaluran material ke offtaker/pabrik beserta fee ekosistem ECOVA (5%). */
export function hitungEkonomiOfftake(nilaiWargaRp: number): EkonomiOfftake {
  const dasar = Math.max(0, Number.isFinite(nilaiWargaRp) ? nilaiWargaRp : 0);
  const estimasiJualOfftakerRp = Math.round(dasar * 1.24);
  const marginEkosistemRp = Math.round(estimasiJualOfftakerRp * 0.05);
  const marginBersihPengepulRp = Math.max(0, estimasiJualOfftakerRp - dasar - marginEkosistemRp);
  return { estimasiJualOfftakerRp, marginEkosistemRp, marginBersihPengepulRp };
}

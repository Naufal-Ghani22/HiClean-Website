/** Faktor konversi konservatif pengurangan emisi dari daur ulang campuran (kg CO2e per kg material). */
const FAKTOR_EMISI_KG = 1.85;
/** Estimasi efisiensi biaya angkut dan pengelolaan residu ke TPA per kg. */
const BIAYA_TPA_PER_KG = 450;
/** Serapan CO2 rata-rata satu pohon dewasa per tahun (kg). */
const SERAPAN_POHON_KG = 21.7;

export interface DampakLingkungan {
  totalKg: number;
  emisiKg: number;
  pohonSetara: number;
  hematTpaRp: number;
}

/** Menghitung estimasi emisi CO2e yang dicegah serta penghematan beban TPA dari berat material terkelola. */
export function hitungDampakLingkungan(totalKg: number): DampakLingkungan {
  const bersih = Math.max(0, Number.isFinite(totalKg) ? totalKg : 0);
  const emisiKg = Math.round(bersih * FAKTOR_EMISI_KG * 10) / 10;
  const pohonSetara = Math.round((emisiKg / SERAPAN_POHON_KG) * 10) / 10;
  const hematTpaRp = Math.round(bersih * BIAYA_TPA_PER_KG);
  return { totalKg: Math.round(bersih * 10) / 10, emisiKg, pohonSetara, hematTpaRp };
}

/** Memberi skor prioritas rute berdasarkan aktivitas dan kesiapan rumah warga. */
export function skorPrioritasRute(item: {
  tiba_pada: Date | string | null;
  selesai_pada: Date | string | null;
  berhalangan_pada: Date | string | null;
  rumah: number;
  kantong: number;
}): number {
  if (item.selesai_pada) return -1;
  if (item.tiba_pada) return 1000;
  if (item.berhalangan_pada) return 0;
  return 100 + item.rumah * 10 + item.kantong;
}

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

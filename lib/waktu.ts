/** Semua hitungan hari memakai WIB, di mana pun servernya berada. */
const ZONA = 'Asia/Jakarta';
const SELISIH = 7 * 3_600_000;
const HARI_MS = 86_400_000;

export const NAMA_HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const;
export const HARI_PENDEK = ['', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;
/** Warga bisa menandai sampai pukul 20.00 malam sebelumnya. */
export const JAM_BATAS = 20;

/** '2027-01-06' menurut WIB. */
export const tanggalWib = (w: Date): string => new Date(w.getTime() + SELISIH).toISOString().slice(0, 10);
/** Gabungan tanggal dan jam WIB menjadi waktu sebenarnya. */
export const waktuWib = (tanggal: string, jam = '00:00'): Date => new Date(`${tanggal}T${jam.slice(0, 5)}:00+07:00`);

export const tambahHari = (tanggal: string, n: number): string =>
  new Date(Date.parse(`${tanggal}T00:00:00Z`) + n * HARI_MS).toISOString().slice(0, 10);
export const selisihHari = (dari: string, ke: string): number =>
  Math.round((Date.parse(`${ke}T00:00:00Z`) - Date.parse(`${dari}T00:00:00Z`)) / HARI_MS);

/** 1 = Senin sampai 7 = Minggu. */
export const hariKe = (tanggal: string): number => new Date(`${tanggal}T00:00:00Z`).getUTCDay() || 7;
/** Tanggal terdekat yang jatuh pada `hari`, termasuk hari `mulai` sendiri. */
export const berikutnya = (mulai: string, hari: number): string => tambahHari(mulai, (hari - hariKe(mulai) + 7) % 7);

export const batasTanda = (tanggal: string): Date => waktuWib(tambahHari(tanggal, -1), `${JAM_BATAS}:00`);

const fmt = (opsi: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('id-ID', { timeZone: ZONA, ...opsi });
const F_TANGGAL = fmt({ day: 'numeric', month: 'long' });
const F_PENDEK = fmt({ day: 'numeric', month: 'short' });
const F_TAHUN = fmt({ day: 'numeric', month: 'long', year: 'numeric' });

const siang = (tanggal: string) => waktuWib(tanggal, '12:00');
/** '6 Januari' */
export const tanggalIndo = (t: string): string => F_TANGGAL.format(siang(t));
/** '6 Jan' */
export const tanggalPendek = (t: string): string => F_PENDEK.format(siang(t));
/** '6 Januari 2027' */
export const tanggalTahun = (t: string): string => F_TAHUN.format(siang(t));
/** 'Rabu, 6 Januari' */
export const hariTanggal = (t: string): string => `${NAMA_HARI[hariKe(t)]}, ${tanggalIndo(t)}`;
/** '07.00', dari jam SQL atau dari waktu. */
export const jamIndo = (j: string | Date): string =>
  (typeof j === 'string' ? j.slice(0, 5) : new Date(j.getTime() + SELISIH).toISOString().slice(11, 16)).replace(':', '.');

/** 'hari ini', 'besok', atau 'Rabu'. */
export function sebutHari(tanggal: string, hariIni: string): string {
  const n = selisihHari(hariIni, tanggal);
  return n === 0 ? 'hari ini' : n === 1 ? 'besok' : n === -1 ? 'kemarin' : NAMA_HARI[hariKe(tanggal)]!;
}

/** Jam tiruan ruang contoh berjalan paling lama 3 jam supaya tidak melompat hari sendiri. */
export function sekarangContoh(waktuContoh: Date, disetel: Date, asli = new Date()): Date {
  const lewat = Math.min(Math.max(asli.getTime() - disetel.getTime(), 0), 3 * 3_600_000);
  return new Date(waktuContoh.getTime() + lewat);
}

/** 'pagi', 'siang', 'sore', atau 'malam'. */
export function bagianHari(jam: string): string {
  const j = Number(jam.slice(0, 2));
  return j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam';
}
export const awalBesar = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Nama hari untuk tombol pemilih. Tanggalnya ikut ditulis kalau bukan hari ini atau besok. */
export const namaPilihan = (tanggal: string, hariIni: string): string => {
  const jarak = selisihHari(hariIni, tanggal);
  return jarak === 0 ? 'Hari ini' : jarak === 1 ? 'Besok' : `${HARI_PENDEK[hariKe(tanggal)]}, ${tanggalPendek(tanggal)}`;
};

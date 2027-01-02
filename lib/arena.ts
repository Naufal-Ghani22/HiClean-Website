/**
 * Tata letak denah rute. Semua posisi dihitung dari data gang, jadi denahnya skematis:
 * urutan gang, jumlah rumah, dan sisi ganjil-genapnya benar, jaraknya tidak diklaim.
 * Satuannya meter khayal. Sumbu y ke bawah (selatan), petugas berangkat dari ujung selatan jalan utama.
 */
export type StatusTitik = 'menunggu' | 'tiba' | 'selesai' | 'berhalangan' | 'tidak_datang';
export interface RumahArena { no: number; status: 'terdaftar' | 'menandai' | 'selesai' | 'lewat'; saya?: boolean }
export interface GangArena { id: string; nama: string; jumlah: number; rumah: RumahArena[] }
export interface TitikArena { gang: string; kunjungan: string; nama: string; jam: string; status: StatusTitik; ringkas: string; ke?: string; peta?: string }
export interface RuteArena { id: string; nama: string; titik: TitikArena[] }

export interface Titik { x: number; y: number }
export interface RumahTata extends Titik { no: number; status: RumahArena['status'] | 'kosong'; saya: boolean; utara: boolean }
export interface GangTata { id: string; nama: string; sisi: 1 | -1; y: number; mulut: Titik; ujung: Titik; tengah: Titik; rumah: RumahTata[] }
export interface Tata { gang: Map<string, GangTata>; tinggi: number; kiri: number; kanan: number; pangkal: Titik; puncak: Titik; pohon: (Titik & { r: number })[] }

export const UKURAN = { jalanUtama: 11, jalanGang: 7, rumah: 9, celah: 2.6, halaman: 2.4 } as const;
const LANGKAH = UKURAN.rumah + UKURAN.celah;
const PISAH = 21;

/** Jalan utama sedikit berkelok supaya terbaca sebagai jalan kampung, bukan garis penggaris. */
export const tengahJalan = (y: number): number => 9 * Math.sin(y / 46) + 3 * Math.sin(y / 17);

export const kolomRumah = (jumlah: number): number => Math.ceil(jumlah / 2);

/** Posisi rumah: ganjil di sisi utara gang, genap di seberangnya, nomor kecil paling dekat jalan utama. */
function letakRumah(no: number, mulut: Titik, sisi: 1 | -1): Titik & { utara: boolean } {
  const utara = no % 2 === 1;
  const kolom = Math.ceil(no / 2) - 1;
  const geser = UKURAN.jalanGang / 2 + UKURAN.halaman + UKURAN.rumah / 2;
  return { x: mulut.x + sisi * (7 + kolom * LANGKAH + UKURAN.rumah / 2), y: mulut.y + (utara ? -geser : geser), utara };
}

export function tataGang(gang: GangArena[]): Tata {
  const tinggi = 62 + Math.max(1, gang.length) * PISAH;
  const isi = new Map<string, GangTata>();
  let kiri = -30;
  let kanan = 30;
  gang.forEach((g, i) => {
    const sisi: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const y = tinggi - 36 - i * PISAH;
    const mulut = { x: tengahJalan(y) + sisi * (UKURAN.jalanUtama / 2), y };
    const ujung = { x: mulut.x + sisi * (7 + kolomRumah(g.jumlah) * LANGKAH + 3), y };
    const peta = new Map(g.rumah.map((r) => [r.no, r]));
    const rumah = Array.from({ length: g.jumlah }, (_, n) => {
      const r = peta.get(n + 1);
      return { no: n + 1, ...letakRumah(n + 1, mulut, sisi), status: r?.status ?? ('kosong' as const), saya: r?.saya ?? false };
    });
    isi.set(g.id, { id: g.id, nama: g.nama, sisi, y, mulut, ujung, tengah: { x: (mulut.x + ujung.x) / 2, y }, rumah });
    kiri = Math.min(kiri, ujung.x - 8);
    kanan = Math.max(kanan, ujung.x + 8);
  });
  return { gang: isi, tinggi, kiri, kanan, pangkal: { x: tengahJalan(tinggi), y: tinggi }, puncak: { x: tengahJalan(0), y: 0 }, pohon: tanam(isi, tinggi, kiri, kanan) };
}

/** Pohon di tanah kosong, letaknya tetap untuk denah yang sama. */
function tanam(gang: Map<string, GangTata>, tinggi: number, kiri: number, kanan: number) {
  let s = 7;
  const acak = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const pohon: (Titik & { r: number })[] = [];
  const baris = [...gang.values()];
  for (let n = 0; n < 260 && pohon.length < 70; n++) {
    const x = kiri - 10 + acak() * (kanan - kiri + 20);
    const y = 4 + acak() * (tinggi - 8);
    const r = 1.8 + acak() * 1.7;
    if (Math.abs(x - tengahJalan(y)) < UKURAN.jalanUtama / 2 + 4) continue;
    const kena = baris.some((g) => Math.abs(y - g.y) < 17.5 && x > Math.min(g.mulut.x, g.ujung.x) - 4 && x < Math.max(g.mulut.x, g.ujung.x) + 4);
    if (!kena && !pohon.some((p) => Math.hypot(p.x - x, p.y - y) < 6)) pohon.push({ x, y, r });
  }
  return pohon;
}

export interface Jalur { titik: Titik[]; panjang: number[]; total: number; henti: { gang: string; masuk: number; ujung: number; keluar: number }[] }

/** Lintasan petugas: menyusuri jalan utama, masuk gang, memutar di ujungnya, lalu keluar ke gang berikutnya. */
export function susunJalur(tata: Tata, urutan: string[]): Jalur {
  const titik: Titik[] = [{ ...tata.pangkal }];
  const panjang = [0];
  const henti: Jalur['henti'] = [];
  const ke = (p: Titik) => {
    const a = titik[titik.length - 1]!;
    const d = Math.hypot(p.x - a.x, p.y - a.y);
    if (d < 0.01) return;
    titik.push(p);
    panjang.push(panjang[panjang.length - 1]! + d);
  };
  let y = tata.pangkal.y;
  const susuri = (tujuan: number) => {
    const n = Math.max(1, Math.ceil(Math.abs(tujuan - y) / 3));
    for (let i = 1; i <= n; i++) { const yy = y + ((tujuan - y) * i) / n; ke({ x: tengahJalan(yy), y: yy }); }
    y = tujuan;
  };
  for (const id of urutan) {
    const g = tata.gang.get(id);
    if (!g) continue;
    susuri(g.y);
    const masuk = panjang[panjang.length - 1]!;
    ke({ x: g.ujung.x - g.sisi * 4, y: g.y });
    const ujung = panjang[panjang.length - 1]!;
    ke({ x: tengahJalan(g.y), y: g.y });
    henti.push({ gang: id, masuk, ujung, keluar: panjang[panjang.length - 1]! });
  }
  return { titik, panjang, total: panjang[panjang.length - 1]!, henti };
}

/** Titik dan arah pada jarak `s` di lintasan. */
export function diJalur(j: Jalur, s: number): Titik & { arah: number } {
  const jarak = Math.min(Math.max(s, 0), j.total);
  let i = 1;
  while (i < j.panjang.length - 1 && j.panjang[i]! < jarak) i++;
  const a = j.titik[i - 1] ?? { x: 0, y: 0 };
  const b = j.titik[i] ?? a;
  const d = (j.panjang[i] ?? 0) - (j.panjang[i - 1] ?? 0) || 1;
  const t = (jarak - (j.panjang[i - 1] ?? 0)) / d;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, arah: j.titik[i] ? Math.atan2(b.y - a.y, b.x - a.x) : -Math.PI / 2 };
}

/**
 * Jarak tempuh petugas saat ini, dibaca dari status kunjungan dan rumah yang sudah dilayani.
 * Ini posisi menurut catatan (tiba, ditimbang, selesai), bukan pelacakan GPS.
 */
export function posisiKini(tata: Tata, jalur: Jalur, titik: TitikArena[]): number {
  let s = 0;
  for (const t of titik) {
    const h = jalur.henti.find((x) => x.gang === t.gang);
    const g = tata.gang.get(t.gang);
    if (!h || !g) continue;
    if (t.status === 'selesai') s = h.keluar;
    if (t.status === 'tiba') {
      const berikut = g.rumah.find((r) => r.status === 'menandai') ?? [...g.rumah].reverse().find((r) => r.status === 'selesai' || r.status === 'lewat');
      const x = berikut ? berikut.x : g.tengah.x;
      return Math.min(h.ujung, h.masuk + Math.abs(x - tengahJalan(g.y)));
    }
  }
  return s;
}

/** Perhentian yang perlu dilihat duluan: yang sedang berjalan, lalu yang belum, lalu yang terakhir. */
export function titikUtama(titik: TitikArena[]): number {
  const a = titik.findIndex((t) => t.status === 'tiba');
  if (a >= 0) return a;
  const b = titik.findIndex((t) => t.status === 'menunggu');
  return b >= 0 ? b : Math.max(0, titik.length - 1);
}

import { diJalur, tengahJalan, UKURAN, type Jalur, type RumahTata, type Tata, type Titik } from '@/lib/arena';

/** Kamera denah. `putar` dan `miring` nol berarti dilihat lurus dari atas. */
export interface Kamera { x: number; y: number; skala: number; putar: number; miring: number; /** 0 berarti bangunan masih rata dengan tanah, 1 berdiri penuh. */ tumbuh?: number }
export interface Layar { lebar: number; tinggi: number }
export interface RuteGambar { jalur: Jalur; jarak: number; warna: string; muatan: boolean; sembunyi?: boolean }
export interface Adegan { tata: Tata; rute: RuteGambar[]; sasaran: Titik | null; denyut: number; redup: Set<string>; sorot?: { gang: string; no: number; naik: number } | null }

export const ATAS = { putar: 0, miring: 0 };
export const MIRING = { putar: -0.52, miring: 0.92 };
export const WARNA_RUTE = ['#1fb25a', '#2f6fed', '#d9772b', '#8a5bd6'];
/** Ujung gelap dan terang tiap rute, dipakai untuk gradasi sepanjang jalurnya. */
const GRADASI: Record<string, [number[], number[], number[]]> = {
  '#1fb25a': [[15, 92, 66], [31, 178, 90], [100, 214, 143]], '#2f6fed': [[24, 66, 158], [47, 111, 237], [122, 167, 255]],
  '#d9772b': [[148, 72, 16], [217, 119, 43], [247, 172, 104]], '#8a5bd6': [[84, 48, 150], [138, 91, 214], [184, 150, 240]],
};
const rona = (warna: string, t: number): string => {
  const [a, b, c] = GRADASI[warna] ?? GRADASI['#1fb25a']!;
  const [x, y, u] = t < 0.5 ? [a, b, t * 2] : [b, c, t * 2 - 1];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i]! - v) * u)).join(' ')})`;
};

const TANAH = '#e4eee6';
const ATAP: Record<RumahTata['status'], [string, string, string, string]> = {
  // selatan, utara, timur, barat
  kosong: ['#dbe5de', '#e6eee8', '#cfdbd3', '#e0e9e3'],
  terdaftar: ['#a9cdb9', '#bcdaca', '#99c0ab', '#b1d3c0'],
  menandai: ['#ffc83d', '#ffd768', '#eeb320', '#ffce50'],
  selesai: ['#157a55', '#1f9a6b', '#0f5c42', '#1a8a60'],
  lewat: ['#dd9487', '#e9aca1', '#cc7d6f', '#e29f93'],
};
const DINDING = ['#f1f6f2', '#dfe8e2', '#fbfdfb', '#d5e0d9']; // utara, timur, selatan, barat

/** Mengubah meter denah menjadi piksel layar. */
export function proyeksi(k: Kamera, l: Layar) {
  const c = Math.cos(k.putar); const s = Math.sin(k.putar);
  const ct = Math.cos(k.miring); const st = Math.sin(k.miring) * (k.tumbuh ?? 1);
  return (x: number, y: number, z = 0): [number, number, number] => {
    const dx = x - k.x; const dy = y - k.y;
    const ry = dx * s + dy * c;
    return [l.lebar / 2 + (dx * c - dy * s) * k.skala, l.tinggi / 2 + (ry * ct - z * st) * k.skala, ry];
  };
}

/** Kamera yang memuat semua titik, dengan ruang kosong di tiap tepi. */
export function pasKe(titik: Titik[], sudut: { putar: number; miring: number }, l: Layar, tepi: { atas: number; bawah: number; sisi: number; /** Tambahan di kanan, tempat tombol peta. */ kanan?: number }, maks = 9): Kamera {
  const c = Math.cos(sudut.putar); const s = Math.sin(sudut.putar); const ct = Math.cos(sudut.miring);
  let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
  for (const p of titik) {
    const rx = p.x * c - p.y * s; const ry = (p.x * s + p.y * c) * ct;
    x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
  }
  const ruang = { l: Math.max(40, l.lebar - tepi.sisi * 2 - (tepi.kanan ?? 0)), t: Math.max(40, l.tinggi - tepi.atas - tepi.bawah) };
  const skala = Math.min(maks, ruang.l / Math.max(1, x1 - x0), ruang.t / Math.max(1, y1 - y0));
  const mx = (x0 + x1) / 2 + (tepi.kanan ?? 0) / 2 / skala; const my = ((y0 + y1) / 2 + (tepi.bawah - tepi.atas) / 2 / skala) / ct;
  return { ...sudut, skala, x: mx * c + my * s, y: -mx * s + my * c };
}

type Pena = CanvasRenderingContext2D;
type Proyektor = ReturnType<typeof proyeksi>;

function bidang(g: Pena, warna: string, titik: [number, number, number][], periksa = true) {
  if (periksa) {
    let luas = 0;
    for (let i = 0; i < titik.length; i++) { const a = titik[i]!; const b = titik[(i + 1) % titik.length]!; luas += a[0] * b[1] - b[0] * a[1]; }
    if (luas <= 0.5) return; // membelakangi kamera
  }
  g.beginPath();
  titik.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.closePath();
  g.fillStyle = warna;
  g.fill();
}

/** Balok dari empat sudut alas berurutan searah jarum jam. */
function balok(g: Pena, p: Proyektor, alas: Titik[], z0: number, z1: number, sisi: string[], atas: string | null) {
  for (let i = 0; i < 4; i++) {
    const a = alas[i]!; const b = alas[(i + 1) % 4]!;
    bidang(g, sisi[i]!, [p(b.x, b.y, z1), p(a.x, a.y, z1), p(a.x, a.y, z0), p(b.x, b.y, z0)]);
  }
  if (atas) bidang(g, atas, alas.map((a) => p(a.x, a.y, z1)));
}

function rumah(g: Pena, p: Proyektor, r: RumahTata, skala: number, redup: boolean, naik = 0) {
  const t = UKURAN.rumah / 2;
  const d = t - 0.5;
  const alas = [{ x: r.x - d, y: r.y - d }, { x: r.x + d, y: r.y - d }, { x: r.x + d, y: r.y + d }, { x: r.x - d, y: r.y + d }];
  g.globalAlpha = redup ? 0.45 : 1;
  const z = 4 + naik * 2.6; const puncak = z + 3;
  balok(g, p, alas, 0, z, DINDING, null);
  const [s, u, ti, b] = ATAP[r.status];
  const kiri = p(r.x - 1.7, r.y, puncak); const kanan = p(r.x + 1.7, r.y, puncak);
  const [bl, tl, tg, bd] = [p(r.x - t, r.y - t, z), p(r.x + t, r.y - t, z), p(r.x + t, r.y + t, z), p(r.x - t, r.y + t, z)];
  bidang(g, u, [bl, tl, kanan, kiri]);
  bidang(g, b, [kiri, bd, bl]);
  bidang(g, ti, [kanan, tl, tg]);
  bidang(g, s, [kiri, kanan, tg, bd]);
  if (naik > 0.02 && !r.saya) { g.beginPath(); [bl, tl, tg, bd].forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.lineWidth = Math.max(1.5, skala * 0.45) * naik; g.strokeStyle = '#0a3d2c'; g.stroke(); }
  if (r.saya) {
    g.beginPath();
    [bl, tl, tg, bd].forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    g.closePath(); g.lineWidth = Math.max(2, skala * 0.8); g.strokeStyle = '#ffc83d'; g.stroke();
  }
  const huruf = skala * 4.2;
  if (huruf >= 9.5) {
    const q = p(r.x, r.y, puncak - 0.6);
    g.font = `800 ${Math.min(huruf, 22)}px "Overpass Variable", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = r.status === 'selesai' ? '#ffffff' : '#12241d';
    g.globalAlpha *= r.status === 'kosong' ? 0.45 : 1;
    g.fillText(String(r.no), q[0], q[1]);
  }
  g.globalAlpha = 1;
}

function pohon(g: Pena, p: Proyektor, t: Titik & { r: number }, skala: number, miring: number) {
  const a = p(t.x, t.y, 0); const q = p(t.x, t.y, t.r * 1.7);
  const r = t.r * skala;
  g.beginPath(); g.ellipse(a[0] + r * 0.25, a[1] + r * 0.2, r, r * Math.max(0.45, Math.cos(miring)), 0, 0, 7); g.fillStyle = 'rgba(18,60,42,0.10)'; g.fill();
  g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fillStyle = '#86c79a'; g.fill();
  g.beginPath(); g.arc(q[0] - r * 0.25, q[1] - r * 0.28, r * 0.6, 0, 7); g.fillStyle = '#a5d9b3'; g.fill();
}

/** Mobil bak petugas, menghadap arah jalannya. Ukurannya tidak pernah lebih kecil dari yang bisa dilihat. */
function mobil(g: Pena, p: Proyektor, m: Titik & { arah: number }, skala: number, warna: string, muatan: boolean) {
  const f = Math.max(1, 30 / (11 * skala));
  const c = Math.cos(m.arah) * f; const s = Math.sin(m.arah) * f;
  const sudut = (u0: number, u1: number, v: number) => ([[u0, -v], [u1, -v], [u1, v], [u0, v]] as const).map(([u, w]) => ({ x: m.x + u * c - w * s, y: m.y + u * s + w * c }));
  const bayang = sudut(-6.2, 6.2, 3.4).map((q) => p(q.x, q.y, 0));
  bidang(g, 'rgba(18,36,29,0.22)', bayang, false);
  const tua = '#0a3d2c';
  balok(g, p, sudut(-5.4, 5.4, 2.7), 0.8 * f, 3.1 * f, [warna, tua, warna, tua], '#0f5c42');
  const bak = { u: -2.6, jalan: () => balok(g, p, sudut(-5, 0, 2.2), 3.1 * f, (muatan ? 5 : 3.6) * f, muatan ? ['#f4b72a', '#dba01a', '#ffc83d', '#e8ad22'] : ['#14694c', '#0f5c42', '#14694c', '#0f5c42'], muatan ? '#ffd768' : '#0a3d2c') };
  const kabin = { u: 2, jalan: () => { balok(g, p, sudut(0.5, 3.9, 2.4), 3.1 * f, 5.9 * f, ['#dff3ea', '#bfe3d3', '#dff3ea', '#bfe3d3'], '#ffffff'); } };
  const dalam = (u: number) => p(m.x + u * c, m.y + u * s)[2];
  [bak, kabin].sort((a, b) => dalam(a.u) - dalam(b.u)).forEach((x) => x.jalan());
}

function garis(g: Pena, p: Proyektor, j: Jalur, dari: number, ke: number) {
  if (ke - dari < 0.05) return false;
  g.beginPath();
  const a = diJalur(j, dari); const q = p(a.x, a.y); g.moveTo(q[0], q[1]);
  for (let i = 0; i < j.titik.length; i++) if (j.panjang[i]! > dari && j.panjang[i]! < ke) { const t = p(j.titik[i]!.x, j.titik[i]!.y); g.lineTo(t[0], t[1]); }
  const b = diJalur(j, ke); const r = p(b.x, b.y); g.lineTo(r[0], r[1]);
  return true;
}

export function gambarAdegan(g: Pena, k: Kamera, l: Layar, a: Adegan) {
  const p = proyeksi(k, l);
  const { tata } = a;
  const dalam = (q: [number, number, number], m = 60) => q[0] > -m && q[0] < l.lebar + m && q[1] > -m && q[1] < l.tinggi + m;
  g.fillStyle = TANAH; g.fillRect(0, 0, l.lebar, l.tinggi);
  g.lineJoin = 'round'; g.lineCap = 'round';

  // Petak sawah dan kali di ujung utara, sebagai penanda arah.
  const lebar0 = tata.kiri - 90; const lebar1 = tata.kanan + 90;
  for (let i = 0; i < 6; i++) bidang(g, i % 2 ? '#d6e9cd' : '#cfe4c4', [p(lebar0, -24 - i * 9), p(lebar1, -24 - i * 9), p(lebar1, -33 - i * 9), p(lebar0, -33 - i * 9)], false);
  const tepiKali: [number, number, number][] = []; const tepiLain: [number, number, number][] = [];
  for (let x = lebar0; x <= lebar1; x += 12) { const y = -14 + 2.4 * Math.sin(x / 19); tepiKali.push(p(x, y - 5)); tepiLain.unshift(p(x, y + 5)); }
  bidang(g, '#b9dcec', [...tepiKali, ...tepiLain], false);

  // Kapling tiap gang, jalan utama, lalu jalan gang.
  for (const q of tata.gang.values()) {
    const x0 = q.mulut.x + q.sisi * 3; const x1 = q.ujung.x + q.sisi * 2; const t = 16.5;
    bidang(g, a.redup.has(q.id) ? '#e9f1ea' : '#f4f8f4', [p(x0, q.y - t), p(x1, q.y - t), p(x1, q.y + t), p(x0, q.y + t)], false);
  }
  const jalan = (tambah: number, warna: string) => {
    const kiri: [number, number, number][] = []; const kanan: [number, number, number][] = [];
    for (let y = -90; y <= tata.tinggi + 90; y += 5) { const x = tengahJalan(y); const h = UKURAN.jalanUtama / 2 + tambah; kiri.push(p(x - h, y)); kanan.unshift(p(x + h, y)); }
    for (const q of tata.gang.values()) {
      const h = UKURAN.jalanGang / 2 + tambah; const x0 = tengahJalan(q.y); const x1 = q.ujung.x + q.sisi * tambah;
      bidang(g, warna, [p(x0, q.y - h), p(x1, q.y - h), p(x1, q.y + h), p(x0, q.y + h)], false);
    }
    bidang(g, warna, [...kiri, ...kanan], false);
  };
  jalan(0.9, '#c9d8ce'); jalan(0, '#ffffff');
  g.beginPath();
  for (let y = -90; y <= tata.tinggi + 90; y += 4) { const q = p(tengahJalan(y), y); if (y === -90) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); }
  g.setLineDash([k.skala * 3.2, k.skala * 3.2]); g.lineCap = 'butt'; g.lineWidth = Math.max(0.8, k.skala * 0.35); g.strokeStyle = '#d7e2da'; g.stroke(); g.setLineDash([]); g.lineCap = 'round';

  // Rute: sisa perjalanan berwarna, yang sudah ditempuh diredupkan.
  const tebal = Math.min(7, Math.max(4, k.skala * 1.7));
  for (const r of a.rute) {
    if (garis(g, p, r.jalur, 0, r.jalur.total)) { g.lineWidth = tebal + 4; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(); }
    if (garis(g, p, r.jalur, r.jarak, r.jalur.total)) {
      // Digambar per potongan pendek, jadi warnanya berangsur terang ke arah tujuan.
      const n = Math.max(1, Math.ceil((r.jalur.total - r.jarak) / 7)); const langkah = (r.jalur.total - r.jarak) / n;
      g.lineWidth = tebal;
      for (let i = 0; i < n; i++) { const d = r.jarak + i * langkah; garis(g, p, r.jalur, d, Math.min(r.jalur.total, d + langkah + 0.6)); g.strokeStyle = rona(r.warna, (d + langkah / 2) / r.jalur.total); g.stroke(); }
      garis(g, p, r.jalur, r.jarak, r.jalur.total);
      if (a.denyut) { g.setLineDash([1, 15]); g.lineDashOffset = -a.denyut * 30; g.lineWidth = tebal * 0.5; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(); g.setLineDash([]); }
    }
    if (garis(g, p, r.jalur, 0, r.jarak)) { g.lineWidth = tebal; g.strokeStyle = '#8fb3a1'; g.stroke(); }
    const q = p(tata.pangkal.x, tata.pangkal.y);
    g.beginPath(); g.ellipse(q[0], q[1], tebal * 1.35, tebal * 1.35 * Math.max(0.6, Math.cos(k.miring)), 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#0f5c42'; g.stroke();
  }

  // Rumah yang dituju berdenyut di halamannya.
  if (a.sasaran) {
    const q = p(a.sasaran.x, a.sasaran.y); const f = (a.denyut % 1.6) / 1.6;
    for (const [r, alfa] of [[0.55 + f * 0.75, 0.42 * (1 - f)], [0.72, 0.28]] as const) {
      g.beginPath(); g.ellipse(q[0], q[1], r * UKURAN.rumah * 1.35 * k.skala, r * UKURAN.rumah * 1.35 * k.skala * Math.max(0.55, Math.cos(k.miring)), 0, 0, 7);
      g.fillStyle = `rgba(31,178,90,${alfa})`; g.fill();
    }
  }

  // Benda berdiri digambar dari yang terjauh.
  const benda: { z: number; gambar: () => void }[] = [];
  for (const t of tata.pohon) { const q = p(t.x, t.y); if (dalam(q)) benda.push({ z: q[2], gambar: () => pohon(g, p, t, k.skala, k.miring) }); }
  for (const q of tata.gang.values()) for (const r of q.rumah) {
    const t = p(r.x, r.y); if (!dalam(t)) continue;
    benda.push({ z: t[2], gambar: () => rumah(g, p, r, k.skala, a.redup.has(q.id), a.sorot?.gang === q.id && a.sorot.no === r.no ? a.sorot.naik : 0) });
    if (r.status === 'menandai') {
      const y = r.y + (r.utara ? 1 : -1) * (UKURAN.rumah / 2 + 1.2);
      benda.push({ z: p(r.x, y)[2], gambar: () => { for (const d of [-1.6, 1.1]) balok(g, p, [{ x: r.x + d - 1, y: y - 0.9 }, { x: r.x + d + 1, y: y - 0.9 }, { x: r.x + d + 1, y: y + 0.9 }, { x: r.x + d - 1, y: y + 0.9 }], 0, 2, ['#c98a12', '#b57a0c', '#d99a1c', '#b57a0c'], '#f2b632'); } });
    }
  }
  for (const r of a.rute) { if (r.sembunyi) continue; const m = diJalur(r.jalur, r.jarak); const q = p(m.x, m.y); benda.push({ z: q[2] + 3, gambar: () => mobil(g, p, m, k.skala, r.warna, r.muatan) }); }
  benda.sort((x, y) => x.z - y.z).forEach((b) => b.gambar());
}

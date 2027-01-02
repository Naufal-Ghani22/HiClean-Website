import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, Euler, ExtrudeGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, LatheGeometry,
  Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { meter, METER_GENTENG, type Jenis, type KumpulanBahan } from './bahan';

/** Nama huruf plang dibuat oleh next/font, jadi dibaca dari variabel CSS. */
export const hurufRambu = () => getComputedStyle(document.documentElement).getPropertyValue('--huruf-rambu').trim() || 'sans-serif';

type Rupa = readonly [Jenis, string];
/** Jenis permukaan dan warnanya. Teksturnya abu-abu, warna aslinya diberikan dari sini. */
const R = {
  rumput: ['rumput', '#ffffff'], tanah: ['aspal', '#a47a57'], tanahGelap: ['aspal', '#7d5a40'], aspal: ['aspal', '#8b918f'], paving: ['paving', '#d9c9b6'], beton: ['beton', '#e0ddd4'],
  kansteen: ['beton', '#f4f2ec'], tiang: ['beton', '#b9b7ae'], marka: ['polos', '#f7f5ee'], lantai: ['beton', '#cdbfae'], umpak: ['beton', '#a59c90'], lisplang: ['kayu', '#f4efe6'],
  kayu: ['kayu', '#7a4a2a'], kayuTua: ['kayu', '#59351f'], kusen: ['kayu', '#f1ece1'], seng: ['logam', '#aab4b2'], besi: ['logam', '#37423f'], baja: ['logam', '#d5dcde'],
  pot: ['kayu', '#b2623f'], batang: ['kayu', '#6b4b34'], inti: ['daun', '#1d3a1a'], kabel: ['polos', '#232b29'],
} as const satisfies Record<string, Rupa>;
const DAUN = ['#3f7a35', '#4f8f3e', '#63a548', '#35692f', '#7bb656'];

const SATU = new Vector3(1, 1, 1);
const ATAS = new Vector3(0, 1, 0);

/** Angka acak yang selalu sama untuk bibit yang sama, jadi tanamannya tidak berubah tiap dibuka. */
const acak = (bibit: number) => () => { bibit = (bibit * 16807) % 2147483647; return bibit / 2147483647; };

/** Koordinat tekstur dari posisi aslinya: mendatar mengikuti sisi, tegak mengikuti kemiringan. */
function petakan(b: BufferGeometry, m: number) {
  const p = b.getAttribute('position');
  const uv = new Float32Array(p.count * 2);
  const [a, c, d, n, h, s] = Array.from({ length: 6 }, () => new Vector3()) as [Vector3, Vector3, Vector3, Vector3, Vector3, Vector3];
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); c.fromBufferAttribute(p, i + 1); d.fromBufferAttribute(p, i + 2);
    n.copy(c).sub(a).cross(h.copy(d).sub(a)).normalize();
    const datar = Math.abs(n.y) > 0.94;
    if (!datar) { h.crossVectors(ATAS, n).normalize(); s.crossVectors(n, h); }
    for (let k = 0; k < 3; k++) {
      const q = [a, c, d][k]!;
      uv[(i + k) * 2] = (datar ? q.x : q.dot(h)) / m;
      uv[(i + k) * 2 + 1] = (datar ? q.z : q.dot(s)) / m;
    }
  }
  b.setAttribute('uv', new Float32BufferAttribute(uv, 2));
}

/** Mengumpulkan banyak bentuk kecil menjadi satu geometri per jenis permukaan, supaya sedikit kali gambar saja. */
export class Rakitan {
  private bagian = new Map<Jenis, BufferGeometry[]>();

  tambah(g: BufferGeometry, [jenis, warna]: Rupa, x = 0, y = 0, z = 0, putar?: Euler, skala: Vector3 = SATU): this {
    const b = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(putar ?? new Euler()), skala));
    for (const nama of Object.keys(b.attributes)) if (nama !== 'position' && nama !== 'normal') b.deleteAttribute(nama);
    const c = new Color(warna);
    const p = b.getAttribute('position');
    const isi = new Float32Array(p.count * 3);
    // Kaki tembok sedikit lebih gelap, seperti bayangan di pertemuan dinding dan lantai.
    b.computeBoundingBox();
    const [bawah, atas] = [b.boundingBox!.min.y, b.boundingBox!.max.y];
    for (let i = 0; i < p.count; i++) {
      const t = jenis === 'plester' && atas - bawah > 0.4 ? 0.74 + 0.26 * ((p.getY(i) - bawah) / (atas - bawah)) : 1;
      isi.set([c.r * t, c.g * t, c.b * t], i * 3);
    }
    b.setAttribute('color', new Float32BufferAttribute(isi, 3));
    petakan(b, meter(jenis));
    return this.simpan(jenis, b);
  }

  simpan(jenis: Jenis, b: BufferGeometry): this {
    const d = this.bagian.get(jenis);
    if (d) d.push(b); else this.bagian.set(jenis, [b]);
    return this;
  }

  /** Balok dengan titik acuan di tengah alasnya. */
  balok(rupa: Rupa, p: number, t: number, l: number, x: number, y: number, z: number): this {
    return this.tambah(new BoxGeometry(p, t, l), rupa, x, y + t / 2, z);
  }

  jadi(bahan: KumpulanBahan): Group {
    const g = new Group();
    for (const [jenis, isi] of this.bagian) {
      const m = new Mesh(mergeGeometries(isi), bahan.bahan[jenis]);
      if (jenis === 'daun') m.material = Object.assign(bahan.bahan.daun, { side: DoubleSide });
      isi.forEach((b) => b.dispose());
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    return g;
  }

  /** Semua bagian menjadi satu geometri, untuk benda yang bahannya satu. */
  satu(): BufferGeometry { return mergeGeometries([...this.bagian.values()].flat()); }
}

const segitiga = (titik: Vector3[]) => {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(titik.flatMap((q) => [q.x, q.y, q.z]), 3));
  g.computeVertexNormals();
  return g;
};

/** Batang bulat di antara dua titik, dipakai untuk bubungan genteng. */
function tabung(a: Vector3, b: Vector3, tebal: number): BufferGeometry {
  const arah = b.clone().sub(a);
  const g = new CylinderGeometry(tebal, tebal, arah.length(), 7, 1).toNonIndexed();
  g.applyQuaternion(new Quaternion().setFromUnitVectors(ATAS, arah.clone().normalize()));
  const t = a.clone().add(b).multiplyScalar(0.5);
  return g.translate(t.x, t.y, t.z);
}

/** Atap perisai (empat sisi) atau pelana (dua sisi), lengkap dengan bubungannya. Segitiga pelana ikut menjadi tembok. */
export function atap(p: number, l: number, t: number, pelana: boolean): BufferGeometry {
  const [a, b] = [p / 2, l / 2];
  const sepanjangX = p >= l;
  const r = pelana ? Math.max(a, b) : Math.abs(a - b) + Math.min(a, b) * 0.34;
  const u = sepanjangX ? new Vector3(-Math.min(r, a), t, 0) : new Vector3(0, t, -Math.min(r, b));
  const v = sepanjangX ? new Vector3(Math.min(r, a), t, 0) : new Vector3(0, t, Math.min(r, b));
  const [A, B, C, D] = [new Vector3(-a, 0, -b), new Vector3(a, 0, -b), new Vector3(a, 0, b), new Vector3(-a, 0, b)];
  const utama = sepanjangX ? [[D, C, v], [D, v, u], [B, A, u], [B, u, v]] : [[C, B, u], [C, u, v], [A, D, v], [A, v, u]];
  const ujung = sepanjangX ? [[C, B, v], [A, D, u]] : [[D, C, v], [B, A, u]];
  const muka = segitiga((pelana ? utama : [...utama, ...ujung]).flat());
  petakan(muka, METER_GENTENG);
  const jurai = pelana ? [] : sepanjangX ? [[A, u], [D, u], [B, v], [C, v]] : [[A, u], [B, u], [C, v], [D, v]];
  const pipa = [[u, v], ...jurai].map(([x, y]) => { const g = tabung(x!, y!, 0.075); g.deleteAttribute('uv'); petakan(g, METER_GENTENG); return g; });
  return mergeGeometries([muka, ...pipa]);
}

export interface RupaRumah { lebar: number; dalam: number; tinggi: number; atap: number; pelana: boolean; toren: boolean; pagar: boolean; kanopi: boolean; dinding: string; genteng: string }
export const RUPA_RUMAH: RupaRumah[] = [
  { lebar: 3.15, dalam: 3.9, tinggi: 2.05, atap: 1.25, pelana: false, toren: false, pagar: true, kanopi: true, dinding: '#f4ecda', genteng: '#b96a4c' },
  { lebar: 3.0, dalam: 3.5, tinggi: 2.35, atap: 1.15, pelana: true, toren: true, pagar: false, kanopi: true, dinding: '#dcebdf', genteng: '#a05f4b' },
  { lebar: 3.2, dalam: 4.1, tinggi: 1.95, atap: 1.35, pelana: false, toren: false, pagar: true, kanopi: false, dinding: '#f7f3ea', genteng: '#b3664a' },
  { lebar: 3.1, dalam: 3.7, tinggi: 2.15, atap: 1.3, pelana: false, toren: true, pagar: true, kanopi: true, dinding: '#f3ddae', genteng: '#93584a' },
  { lebar: 3.2, dalam: 3.4, tinggi: 2.5, atap: 1.1, pelana: true, toren: false, pagar: false, kanopi: true, dinding: '#eef0ea', genteng: '#bf7757' },
  { lebar: 2.95, dalam: 4.0, tinggi: 2.0, atap: 1.3, pelana: false, toren: false, pagar: true, kanopi: false, dinding: '#f2d9c4', genteng: '#a6624c' },
  { lebar: 3.2, dalam: 3.8, tinggi: 2.2, atap: 1.2, pelana: false, toren: true, pagar: true, kanopi: true, dinding: '#d8e6e6', genteng: '#b56c50' },
];

/** Rumpun daun: helai-helai kecil di permukaan bola, arah cahayanya mengikuti bola supaya terlihat rimbun. */
function rumpun(r: Rakitan, x: number, y: number, z: number, jari: number, jumlah: number, besar: number, bibit: number, gepeng = 0.86) {
  const u = acak(bibit);
  const [pos, nor, war] = [[], [], []] as [number[], number[], number[]];
  const [n, t, b, q] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const c = new Color();
  for (let i = 0; i < jumlah; i++) {
    const [f, h] = [u() * Math.PI * 2, 1 - 2 * u()];
    const s = Math.sqrt(1 - h * h);
    n.set(Math.cos(f) * s, h * gepeng, Math.sin(f) * s);
    const d = jari * (0.72 + 0.34 * u());
    const pusat = q.copy(n).multiplyScalar(d).add(new Vector3(x, y, z)).clone();
    const miring = n.clone().add(new Vector3(u() - 0.5, u() - 0.2, u() - 0.5).multiplyScalar(1.1)).normalize();
    t.crossVectors(miring, new Vector3(u() - 0.5, u() - 0.5, u() - 0.5)).normalize();
    b.crossVectors(miring, t);
    const [pj, lb] = [besar * (0.75 + 0.6 * u()), besar * (0.34 + 0.2 * u())];
    const titik = [t.clone().multiplyScalar(-pj), b.clone().multiplyScalar(-lb), t.clone().multiplyScalar(pj), b.clone().multiplyScalar(lb)].map((k) => k.add(pusat));
    c.set(DAUN[Math.floor(u() * DAUN.length)]!).multiplyScalar(0.62 + 0.46 * (0.5 + h / 2) + u() * 0.14);
    for (const k of [0, 1, 2, 0, 2, 3]) { const w = titik[k]!; pos.push(w.x, w.y, w.z); nor.push(n.x, n.y, n.z); war.push(c.r, c.g, c.b); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new Float32BufferAttribute(war, 3));
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  r.simpan('daun', g).tambah(new IcosahedronGeometry(jari * 0.72, 1), R.inti, x, y, z, undefined, new Vector3(1, gepeng, 1));
}

export function pohon(r: Rakitan, x: number, z: number, t: number, bibit: number) {
  const u = acak(bibit);
  r.tambah(new CylinderGeometry(t * 0.035, t * 0.06, t, 8), R.batang, x, t / 2, z);
  for (let i = 0; i < 6; i++) {
    const f = (i / 6) * Math.PI * 2 + u();
    const d = i ? t * 0.3 : 0;
    const [px, py, pz] = [x + Math.cos(f) * d, t * (i ? 1.02 + u() * 0.2 : 1.36), z + Math.sin(f) * d];
    r.simpan('kayu', warnai(tabung(new Vector3(x, t * 0.72, z), new Vector3(px, py, pz), t * 0.018), R.batang[1]));
    rumpun(r, px, py, pz, t * (0.25 + u() * 0.07), 420, t * 0.033, Math.floor(bibit * 7 + i * 131 + 1));
  }
}

function warnai(g: BufferGeometry, warna: string): BufferGeometry {
  const c = new Color(warna);
  const n = g.getAttribute('position').count;
  g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
  return g;
}

/** Pohon pisang: daun panjang yang melengkung ke bawah. */
export function pisang(r: Rakitan, x: number, z: number, t: number, bibit: number) {
  const u = acak(bibit);
  r.tambah(new CylinderGeometry(0.07, 0.12, t, 9), ['daun', '#8a9a52'], x, t / 2, z);
  for (let i = 0; i < 8; i++) {
    const f = (i / 8) * Math.PI * 2 + u() * 0.5;
    const [pj, naik] = [t * (0.72 + u() * 0.25), 0.75 + u() * 0.45];
    const samping = new Vector3(-Math.sin(f), 0, Math.cos(f));
    const tulang = Array.from({ length: 8 }, (_, k) => { const s = k / 7; return new Vector3(x + Math.cos(f) * pj * s, t * 0.94 + naik * s * 1.1 - naik * 1.5 * s * s, z + Math.sin(f) * pj * s); });
    const lebar = (k: number) => 0.2 * Math.sin(Math.PI * Math.min(1, 0.1 + (k / 7) * 0.92)) ** 0.6;
    const titik: Vector3[] = [];
    for (let k = 0; k < 7; k++) for (const arah of [-1, 1]) {
      const [a, b] = [tulang[k]!, tulang[k + 1]!];
      const turun = (v: Vector3, w: number) => v.clone().addScaledVector(samping, arah * w).setY(v.y - w * 0.35);
      const [c, d] = [turun(a, lebar(k)), turun(b, lebar(k + 1))];
      titik.push(...(arah > 0 ? [a, c, d, a, d, b] : [a, d, c, a, b, d]));
    }
    r.tambah(segitiga(titik), ['daun', ['#5f9c3c', '#78b04a', '#4c8735'][i % 3]!]);
  }
}

/** Muka rumah di z = 0, badan rumah mundur ke z negatif, teras maju ke arah jalan. */
export function rumah(r: Rakitan, kaca: Rakitan, x: number, d: RupaRumah, cermin: boolean, bibit: number) {
  const s = cermin ? -1 : 1;
  const a = d.lebar / 2;
  const tembok: Rupa = ['plester', d.dinding];
  const atas = d.tinggi + 0.16;
  r.balok(R.lantai, d.lebar + 0.2, 0.16, d.dalam + 1.1, x, 0, -d.dalam / 2 + 0.45);
  r.balok(tembok, d.lebar, d.tinggi, d.dalam, x, 0.16, -d.dalam / 2);
  r.balok(R.umpak, d.lebar + 0.05, 0.3, d.dalam + 0.05, x, 0.16, -d.dalam / 2);
  // Pintu kayu dengan panel dan gagangnya.
  const xp = x + s * a * 0.42;
  r.balok(R.kusen, 0.8, 1.52, 0.1, xp, 0.16, 0.02).balok(R.kayu, 0.64, 1.42, 0.12, xp, 0.16, 0.03);
  for (const y of [0.3, 0.92]) r.balok(R.kayuTua, 0.44, 0.48, 0.03, xp, y, 0.09);
  r.tambah(new SphereGeometry(0.028, 8, 6), R.baja, xp + s * 0.25, 0.86, 0.115);
  // Jendela dua daun dengan ambang dan palang.
  const jendela = (px: number, py: number, pz: number, lb: number, tg: number, samping: boolean) => {
    const B = (rp: Rupa | null, p: number, t: number, l: number, dx: number, y: number, dz: number) => (rp ? r : kaca).balok(rp ?? R.marka, samping ? l : p, t, samping ? p : l, px + (samping ? dz : dx), y, pz + (samping ? dx : dz));
    B(R.kusen, lb + 0.16, tg + 0.16, 0.08, 0, py - 0.08, 0);
    B(null, lb, tg, 0.03, 0, py, samping ? -0.035 : 0.045);
    for (const i of [-1, 0, 1]) B(R.kusen, 0.05, tg, 0.05, (i * lb) / 2, py, samping ? -0.05 : 0.06);
    B(R.kusen, lb, 0.04, 0.05, 0, py + tg * 0.68, samping ? -0.05 : 0.06);
    B(R.kansteen, lb + 0.3, 0.07, 0.2, 0, py - 0.15, samping ? -0.05 : 0.06);
  };
  jendela(x - s * a * 0.4, 0.82, 0.02, 1.02, 0.8, false);
  jendela(x - a, 0.86, -d.dalam * 0.34, 0.8, 0.74, true);
  jendela(x - a, 0.86, -d.dalam * 0.72, 0.8, 0.74, true);
  // Lisplang di bawah genteng.
  const [lp, ll] = [d.lebar + 0.5, d.dalam + 0.5];
  for (const i of [-1, 1]) r.balok(R.lisplang, lp, 0.13, 0.05, x, atas - 0.1, -d.dalam / 2 + (i * ll) / 2).balok(R.lisplang, 0.05, 0.13, ll, x + (i * lp) / 2, atas - 0.1, -d.dalam / 2);
  r.balok(R.lisplang, lp - 0.06, 0.03, ll - 0.06, x, atas - 0.06, -d.dalam / 2);
  if (d.pelana) for (const [z, h] of [[0, 1], [-d.dalam, -1]] as const) {
    const t = (d.atap * a) / (lp / 2);
    const [k, n, p] = [new Vector3(-a, 0, 0), new Vector3(a, 0, 0), new Vector3(0, t, 0)];
    r.tambah(segitiga(h > 0 ? [k, n, p] : [n, k, p]), tembok, x, atas, z);
    if (h > 0) r.tambah(new CylinderGeometry(0.2, 0.2, 0.06, 18), R.kusen, x, atas + t * 0.36, 0.01, new Euler(Math.PI / 2, 0, 0)).tambah(new CylinderGeometry(0.14, 0.14, 0.08, 18), R.kayuTua, x, atas + t * 0.36, 0.01, new Euler(Math.PI / 2, 0, 0));
  }
  if (d.kanopi) {
    r.tambah(new BoxGeometry(d.lebar * 0.98, 0.05, 1.15), R.seng, x, 1.9, 0.5, new Euler(0.15, 0, 0));
    for (let i = 0; i < 15; i++) r.tambah(new CylinderGeometry(0.025, 0.025, 1.15, 5), R.seng, x - d.lebar * 0.49 + (i * d.lebar * 0.98) / 14, 1.925, 0.5, new Euler(Math.PI / 2 + 0.15, 0, 0));
    for (const i of [-1, 1]) r.tambah(new CylinderGeometry(0.035, 0.035, 1.64, 8), R.besi, x + i * a * 0.88, 0.98, 0.94);
    // Lampu teras ikut menyala bersama jendela.
    kaca.tambah(new SphereGeometry(0.07, 10, 8), R.marka, xp, 1.76, 0.5);
  }
  if (d.pagar) {
    const tiang = (px: number) => r.balok(tembok, 0.16, 0.74, 0.16, px, 0.1, 1.02).balok(R.kansteen, 0.22, 0.06, 0.22, px, 0.84, 1.02);
    const [kiri, lebar] = [x - s * a * 0.5, d.lebar * 0.46];
    r.balok(tembok, lebar, 0.34, 0.1, kiri, 0.1, 1.02);
    for (let i = 0; i < 11; i++) r.balok(R.besi, 0.025, 0.36, 0.025, kiri - lebar / 2 + 0.1 + (i * (lebar - 0.2)) / 10, 0.42, 1.02);
    r.balok(R.besi, lebar, 0.03, 0.04, kiri, 0.74, 1.02);
    tiang(kiri - lebar / 2); tiang(kiri + lebar / 2); tiang(x + s * a * 0.92);
  }
  if (d.toren) {
    const [tx, tz] = [x + s * a * 0.62, -d.dalam * 0.86];
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) r.balok(R.besi, 0.05, 1.35, 0.05, tx + i * 0.26, atas, tz + j * 0.26);
    r.balok(R.besi, 0.72, 0.05, 0.72, tx, atas + 1.35, tz).tambah(new CylinderGeometry(0.34, 0.34, 0.72, 24), R.baja, tx, atas + 1.77, tz).tambah(new ConeGeometry(0.34, 0.16, 24), R.baja, tx, atas + 2.21, tz);
    for (const y of [1.56, 1.77, 1.98]) r.tambah(new TorusGeometry(0.34, 0.016, 6, 24), R.baja, tx, atas + y, tz, new Euler(Math.PI / 2, 0, 0));
  }
  // Pot tanaman di teras.
  for (const [i, t] of [[0.9, 0.24], [0.68, 0.17]] as const) {
    const px = x - s * a * i;
    r.tambah(new CylinderGeometry(0.13, 0.09, 0.2, 12), R.pot, px, 0.26, 0.62);
    rumpun(r, px, 0.34 + t, 0.62, t, 130, 0.052, bibit * 31 + Math.round(i * 100));
  }
}

/** Tekstur plang nama gang. Hurufnya sama dengan plang di aplikasi. */
export function plang(tulisan: string, lebar: number, tinggi: number): Mesh {
  const k = document.createElement('canvas');
  k.width = 1024;
  k.height = Math.round((1024 * tinggi) / lebar);
  const c = k.getContext('2d')!;
  c.fillStyle = '#0f5c42';
  c.fillRect(0, 0, k.width, k.height);
  c.strokeStyle = '#fff';
  c.lineWidth = 14;
  c.beginPath();
  c.roundRect(24, 24, k.width - 48, k.height - 48, 34);
  c.stroke();
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let u = k.height * 0.56;
  do { c.font = `800 ${u}px ${hurufRambu()}, sans-serif`; u -= 4; } while (c.measureText(tulisan).width > k.width - 130);
  c.fillText(tulisan, k.width / 2, k.height / 2 + u * 0.07);
  const t = new CanvasTexture(k);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return new Mesh(new PlaneGeometry(lebar, tinggi), new MeshStandardMaterial({ map: t, roughness: 0.4, metalness: 0.1 }));
}

/** Satu gang utuh di atas potongan tanahnya. Titik x nol ada di tengah gang. */
export function gang(nama: string, jumlah: number, jarak: number, mulaiRupa: number, bahan: KumpulanBahan): { grup: Group; atap: { mesh: Mesh; asal: Color }[]; x: number[]; puncak: number[]; panjang: number } {
  const grup = new Group();
  const r = new Rakitan();
  const k = new Rakitan();
  const panjang = jumlah * jarak + 3.4;
  const geser = 0.9;
  const tepi = panjang / 2;
  r.balok(R.rumput, panjang, 0.16, 12.2, 0, -0.16, 0.5).balok(R.tanah, panjang, 0.34, 12.2, 0, -0.5, 0.5).balok(R.tanahGelap, panjang, 0.36, 12.2, 0, -0.86, 0.5);
  // Aspal, kansteen, dan trotoar paving di depan rumah.
  r.balok(R.aspal, panjang, 0.02, 3.3, 0, 0, 2.95).balok(R.paving, panjang, 0.05, 1.3, 0, 0, 0.52);
  for (let x = -tepi + 0.35; x < tepi; x += 0.7) for (const z of [1.24, 4.66]) r.balok(R.kansteen, 0.67, 0.1, 0.15, x, 0, z);
  for (let x = -tepi + 1; x < tepi - 0.4; x += 1.9) r.balok(R.marka, 0.85, 0.006, 0.1, x, 0.02, 2.95);

  const posisi: number[] = [];
  const puncak: number[] = [];
  const daftarAtap: { mesh: Mesh; asal: Color }[] = [];
  for (let i = 0; i < jumlah; i++) {
    const d = RUPA_RUMAH[(i + mulaiRupa) % RUPA_RUMAH.length]!;
    const x = (i - (jumlah - 1) / 2) * jarak + geser;
    rumah(r, k, x, d, i % 2 === 1, i + mulaiRupa + 2);
    const mesh = new Mesh(atap(d.lebar + 0.56, d.dalam + 0.56, d.atap, d.pelana), bahan.atap());
    mesh.position.set(x, d.tinggi + 0.17, -d.dalam / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    grup.add(mesh);
    daftarAtap.push({ mesh, asal: new Color(d.genteng) });
    posisi.push(x);
    puncak.push(d.tinggi + d.atap * 0.62);
  }
  // Tiang listrik, kabel, pohon, dan tanaman di seberang.
  const tiang = posisi.filter((_, i) => i % 2 === 0).map((x) => x + jarak / 2);
  for (const x of tiang) {
    r.tambah(new CylinderGeometry(0.055, 0.085, 4.7, 10), R.tiang, x, 2.35, 1.06).balok(R.besi, 0.07, 0.07, 0.9, x, 4.35, 1.06);
    for (const z of [0.68, 1.44]) r.tambah(new CylinderGeometry(0.03, 0.04, 0.11, 8), R.kansteen, x, 4.47, z);
    // Lampu jalan kecil.
    r.tambah(new BoxGeometry(0.05, 0.05, 0.7), R.besi, x, 3.7, 1.4, new Euler(-0.2, 0, 0)).balok(R.besi, 0.13, 0.06, 0.3, x, 3.74, 1.8);
    k.balok(R.marka, 0.1, 0.03, 0.24, x, 3.71, 1.8);
  }
  for (let i = 0; i < tiang.length - 1; i++) {
    const [a, b] = [tiang[i]!, tiang[i + 1]!];
    for (const z of [0.68, 1.44]) for (let n = 0; n < 10; n++) {
      const titik = (t: number) => new Vector3(lerp(a, b, t), 4.5 - Math.sin(t * Math.PI) * 0.42, z);
      r.simpan('polos', warnai(tabung(titik(n / 10), titik((n + 1) / 10), 0.011), R.kabel[1]));
    }
  }
  pohon(r, tepi - 1, -3.9, 2.5, 11 + jumlah);
  pohon(r, -tepi + 1.1, -4.2, 2.2, 23 + jumlah);
  pohon(r, tepi * 0.36, 5.75, 1.5, 41 + jumlah);
  pisang(r, tepi - 1.4, 0.15, 1.5, 7);
  pisang(r, -tepi + 1.5, -2.1, 1.7, 13);
  pisang(r, -tepi * 0.52, 5.8, 1.25, 17);
  const petak = jumlah * 2;
  for (let i = 0; i < petak; i++) {
    const x = -tepi + 2.6 + i * ((panjang - 4) / petak);
    if (i % 5 === 3) continue;
    r.balok(R.beton, 1.2, 0.28, 0.5, x, 0, 5.3).balok(R.tanahGelap, 1.08, 0.02, 0.38, x, 0.27, 5.3);
    rumpun(r, x - 0.32, 0.48, 5.3, 0.27, 130, 0.055, 101 + i * 17);
    rumpun(r, x + 0.02, 0.43, 5.32, 0.22, 100, 0.05, 151 + i * 19);
    rumpun(r, x + 0.34, 0.47, 5.28, 0.25, 120, 0.055, 211 + i * 23);
  }
  // Gapura di mulut gang, dengan topi genteng kecil.
  const gx = -tepi + 0.75;
  const gapura: Rupa = ['plester', '#f7f2e6'];
  for (const z of [0.95, 4.95]) r.balok(gapura, 0.5, 3.5, 0.5, gx, 0, z).balok(R.kansteen, 0.64, 0.14, 0.64, gx, 3.5, z).balok(R.umpak, 0.66, 0.5, 0.66, gx, 0, z);
  r.balok(gapura, 0.34, 1.12, 4.5, gx, 3.62, 2.95);
  const topi = new Mesh(atap(0.7, 4.95, 0.26, false), bahan.atap());
  (topi.material as MeshStandardMaterial).color.set('#a9624b');
  topi.position.set(gx, 4.74, 2.95);
  topi.castShadow = true;
  const p = plang(nama, 4, 0.86);
  p.position.set(gx - 0.18, 4.13, 2.95);
  p.rotation.y = -Math.PI / 2;
  const jendela = new Mesh(k.satu(), bahan.kaca);
  grup.add(r.jadi(bahan), jendela, topi, p);
  return { grup, atap: daftarAtap, x: posisi, puncak, panjang };
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Pickup dari logo, menghadap x positif. Titik nol di tengah, di permukaan jalan. */
export function pickup(bahan: KumpulanBahan): Group {
  const r = new Rakitan();
  const cat: Rupa = ['cat', '#17a04f'];
  const tua: Rupa = ['cat', '#0c5a3d'];
  const karet: Rupa = ['polos', '#191d1c'];
  const kaca: Rupa = ['mengilap', '#1d2b2e'];
  const krom: Rupa = ['logam', '#e4e9ea'];
  const kotak = (rp: Rupa, p: number, t: number, l: number, x: number, y: number, z: number, j = 0.05) => r.tambah(new RoundedBoxGeometry(p, t, l, 3, Math.min(j, p / 2.1, t / 2.1, l / 2.1)), rp, x, y + t / 2, z);
  const kabin = new Shape();
  kabin.moveTo(0, 0.42); kabin.lineTo(0, 1.5); kabin.quadraticCurveTo(0.02, 1.58, 0.1, 1.58); kabin.lineTo(0.82, 1.56); kabin.quadraticCurveTo(0.92, 1.54, 0.98, 1.44);
  kabin.lineTo(1.26, 1); kabin.lineTo(1.7, 0.92); kabin.quadraticCurveTo(1.8, 0.88, 1.8, 0.78); kabin.lineTo(1.8, 0.42); kabin.closePath();
  r.tambah(new ExtrudeGeometry(kabin, { depth: 1.44, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 8 }), cat, 0.02, 0, -0.72);
  // Bak belakang dengan rusuk luar dan lantai bergelombang.
  kotak(tua, 2.02, 0.14, 1.58, -0.99, 0.42, 0);
  for (const z of [-0.77, 0.77]) {
    kotak(cat, 2.02, 0.48, 0.07, -0.99, 0.56, z);
    kotak(tua, 2.06, 0.05, 0.11, -0.99, 1.02, z, 0.02);
    for (const x of [-1.78, -1.26, -0.74, -0.22]) kotak(tua, 0.05, 0.4, 0.035, x, 0.58, z + Math.sign(z) * 0.045, 0.01);
  }
  kotak(cat, 0.07, 0.48, 1.52, -1.97, 0.56, 0);
  kotak(tua, 0.07, 0.86, 1.5, -0.05, 0.56, 0);
  for (let i = 0; i < 7; i++) r.balok(tua, 1.9, 0.02, 0.06, -0.99, 0.56, -0.6 + i * 0.2);
  // Rangka, bemper, gril, lampu, dan pelat nomor.
  r.balok(karet, 3.5, 0.14, 1.1, -0.1, 0.28, 0);
  kotak(['polos', '#2c3332'], 0.14, 0.2, 1.56, 1.88, 0.36, 0);
  kotak(karet, 0.04, 0.14, 0.72, 1.885, 0.66, 0, 0.01);
  for (const z of [-0.56, 0.56]) { kotak(krom, 0.05, 0.2, 0.28, 1.865, 0.63, z, 0.02); kotak(['mengilap', '#fff3cf'], 0.04, 0.15, 0.22, 1.885, 0.655, z, 0.02); kotak(['mengilap', '#c22f1e'], 0.03, 0.18, 0.1, -2.01, 0.66, z * 1.2, 0.01); }
  r.balok(['polos', '#ffc83d'], 0.02, 0.13, 0.42, 1.965, 0.4, 0).balok(['polos', '#ffc83d'], 0.03, 0.13, 0.42, -2.02, 0.43, 0);
  // Kaca samping mengikuti garis atap, kaca depan miring.
  const sisi = new Shape();
  sisi.moveTo(0.22, 1.02); sisi.lineTo(0.22, 1.42); sisi.lineTo(0.8, 1.42); sisi.lineTo(1.08, 1.02); sisi.closePath();
  for (const z of [-0.822, 0.792]) r.tambah(new ExtrudeGeometry(sisi, { depth: 0.03, bevelEnabled: false }), kaca, 0.02, 0, z);
  r.tambah(new BoxGeometry(0.02, 0.52, 1.3), kaca, 1.19, 1.24, 0, new Euler(0, 0, 0.565));
  for (const z of [-0.81, 0.81]) { r.balok(tua, 0.012, 0.5, 0.012, 0.2, 0.48, z); r.balok(tua, 0.012, 0.5, 0.012, 1.12, 0.48, z); kotak(karet, 0.14, 0.035, 0.03, 0.34, 0.86, z, 0.01); kotak(karet, 0.07, 0.17, 0.11, 1.06, 1.06, z * 1.14, 0.03); }
  for (const [x, z] of [[-1.28, -0.7], [-1.28, 0.7], [1.12, -0.7], [1.12, 0.7]] as const) {
    const putar = new Euler(Math.PI / 2, 0, 0);
    r.tambah(new CylinderGeometry(0.41, 0.41, 0.2, 24), ['polos', '#101413'], x, 0.44, z * 1.02, putar);
    r.tambah(new TorusGeometry(0.25, 0.1, 12, 30), karet, x, 0.345, z * 1.1).tambah(new CylinderGeometry(0.27, 0.27, 0.19, 24), karet, x, 0.345, z * 1.08, putar);
    r.tambah(new CylinderGeometry(0.18, 0.18, 0.26, 20), krom, x, 0.345, z * 1.08, putar).tambah(new CylinderGeometry(0.07, 0.07, 0.29, 12), ['logam', '#9aa3a4'], x, 0.345, z * 1.08, putar);
  }
  return r.jadi(bahan);
}

/** Karung plastik terikat: pantatnya melebar di lantai, badannya berkerut, mulutnya dipuntir lalu mekar. */
export function bentukKantong(): BufferGeometry {
  // Profil dari bawah ke atas: [jari-jari, tinggi].
  const profil = [[0, 0], [0.2, 0], [0.285, 0.03], [0.325, 0.11], [0.325, 0.22], [0.295, 0.34], [0.235, 0.45], [0.15, 0.54], [0.07, 0.6], [0.045, 0.635], [0.06, 0.67], [0.115, 0.74], [0.15, 0.79]];
  const g = new LatheGeometry(profil.map(([x, y]) => new Vector2(x, y)), 44);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const f = Math.atan2(z, x);
    const naik = Math.min(1, Math.max(0, (y - 0.16) / 0.34));
    // Kerutan rapat di dekat ikatan, lekukan besar dan tidak rata di badan.
    const kerut = 1 + Math.sin(f * 11 + Math.sin(f * 3) * 2) * 0.1 * naik + (Math.sin(f * 2 + 0.6) * 0.07 + Math.sin(f * 3 - y * 7) * 0.05 + Math.sin(f * 5 + y * 13) * 0.025) * (1 - naik * 0.6);
    p.setXYZ(i, x * kerut * 1.08, y * (1 + Math.sin(f * 2 + 1) * 0.045), z * kerut * 0.9);
  }
  g.computeVertexNormals();
  const r = new Rakitan();
  r.tambah(g, ['polos', '#ffffff']).tambah(new TorusGeometry(0.055, 0.016, 6, 16), ['polos', '#d8c9a0'], 0, 0.635, 0, new Euler(Math.PI / 2, 0, 0));
  return r.satu();
}

export function timbangan(bahan: KumpulanBahan): Group {
  const r = new Rakitan();
  const putar = new Euler(Math.PI / 2, 0, 0);
  r.tambah(new RoundedBoxGeometry(1.5, 0.12, 1, 3, 0.04), R.besi, 0.1, 0.07, 0).tambah(new RoundedBoxGeometry(1.4, 0.05, 0.9, 2, 0.02), R.baja, 0.1, 0.155, 0);
  r.tambah(new CylinderGeometry(0.05, 0.05, 1.25, 12), ['cat', '#0f5c42'], 0.72, 0.72, 0);
  r.tambah(new CylinderGeometry(0.34, 0.34, 0.14, 32), ['cat', '#0f5c42'], 0.72, 1.48, 0, putar).tambah(new CylinderGeometry(0.28, 0.28, 0.16, 32), ['polos', '#ffffff'], 0.72, 1.48, 0, putar);
  for (let i = 0; i < 12; i++) { const f = (i / 12) * Math.PI * 2; r.tambah(new BoxGeometry(0.014, 0.05, 0.01), ['polos', '#12241d'], 0.72 + Math.sin(f) * 0.235, 1.48 + Math.cos(f) * 0.235, 0.083, new Euler(0, 0, -f)); }
  r.tambah(new BoxGeometry(0.022, 0.2, 0.012), ['polos', '#a92f1d'], 0.77, 1.55, 0.09, new Euler(0, 0, -0.62)).tambah(new CylinderGeometry(0.03, 0.03, 0.02, 10), ['polos', '#12241d'], 0.72, 1.48, 0.09, putar);
  return r.jadi(bahan);
}

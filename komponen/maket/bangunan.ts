import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, Euler, ExtrudeGeometry, Float32BufferAttribute, Group, IcosahedronGeometry,
  Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, Shape, SphereGeometry, SRGBColorSpace, Vector3, type Material,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Nama huruf plang dibuat oleh next/font, jadi dibaca dari variabel CSS. */
export const hurufRambu = () => getComputedStyle(document.documentElement).getPropertyValue('--huruf-rambu').trim() || 'sans-serif';

/** Maket dari kertas putih. Warna hanya dipakai untuk hal yang berarti: atap yang menandai, kantong, dan pickup. */
export const W = {
  kertas: '#f6faf7', kertasTeduh: '#dde8e1', kusen: '#b7cabf', pintu: '#8eaa9b', alas: '#e6efe9', sisiAlas: '#b5c9be', jalan: '#c3d2c9', marka: '#f6faf7',
  daun: '#a9d3b6', daunTua: '#8fc3a0', kabel: '#8aa396', hutan: '#0f5c42', hijau: '#1fb25a', kuning: '#ffc83d', gelap: '#12241d',
} as const;

const SATU = new Vector3(1, 1, 1);

/** Mengumpulkan banyak bentuk kecil menjadi satu geometri berwarna, supaya sekali gambar saja. */
export class Rakitan {
  private bagian: BufferGeometry[] = [];

  tambah(g: BufferGeometry, warna: string, x = 0, y = 0, z = 0, putar?: Euler, skala: Vector3 = SATU): this {
    const b = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(putar ?? new Euler()), skala));
    for (const nama of Object.keys(b.attributes)) if (nama !== 'position' && nama !== 'normal') b.deleteAttribute(nama);
    const c = new Color(warna);
    const n = b.getAttribute('position').count;
    b.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
    this.bagian.push(b);
    return this;
  }

  /** Balok dengan titik acuan di tengah alasnya. */
  balok(warna: string, p: number, t: number, l: number, x: number, y: number, z: number): this {
    return this.tambah(new BoxGeometry(p, t, l), warna, x, y + t / 2, z);
  }

  jadi(bahan: Material, teduh = true): Mesh {
    const m = new Mesh(mergeGeometries(this.bagian), bahan);
    this.bagian.forEach((b) => b.dispose());
    m.castShadow = teduh;
    m.receiveShadow = true;
    return m;
  }
}

/** Atap perisai (empat sisi) atau pelana (dua sisi). Bubungannya mengikuti sisi yang lebih panjang. */
export function atap(p: number, l: number, t: number, pelana: boolean): BufferGeometry {
  const [a, b] = [p / 2, l / 2];
  const sepanjangX = p >= l;
  const r = pelana ? Math.max(a, b) : Math.abs(a - b) + Math.min(a, b) * 0.34;
  const u = sepanjangX ? new Vector3(-Math.min(r, a), t, 0) : new Vector3(0, t, -Math.min(r, b));
  const v = sepanjangX ? new Vector3(Math.min(r, a), t, 0) : new Vector3(0, t, Math.min(r, b));
  const [A, B, C, D] = [new Vector3(-a, 0, -b), new Vector3(a, 0, -b), new Vector3(a, 0, b), new Vector3(-a, 0, b)];
  const sisi = sepanjangX ? [[D, C, v], [D, v, u], [B, A, u], [B, u, v], [C, B, v], [A, D, u]] : [[D, C, v], [C, B, u], [C, u, v], [B, A, u], [A, D, v], [A, v, u]];
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(sisi.flat().flatMap((q) => [q!.x, q!.y, q!.z]), 3));
  g.computeVertexNormals();
  return g;
}

export interface RupaRumah { lebar: number; dalam: number; tinggi: number; atap: number; pelana: boolean; toren: boolean; pagar: boolean; kanopi: boolean }
export const RUPA_RUMAH: RupaRumah[] = [
  { lebar: 3.15, dalam: 3.9, tinggi: 2.05, atap: 1.25, pelana: false, toren: false, pagar: true, kanopi: true },
  { lebar: 3.0, dalam: 3.5, tinggi: 2.35, atap: 1.05, pelana: true, toren: true, pagar: false, kanopi: true },
  { lebar: 3.2, dalam: 4.1, tinggi: 1.95, atap: 1.35, pelana: false, toren: false, pagar: true, kanopi: false },
  { lebar: 3.1, dalam: 3.7, tinggi: 2.15, atap: 1.3, pelana: false, toren: true, pagar: true, kanopi: true },
  { lebar: 3.2, dalam: 3.4, tinggi: 2.5, atap: 1.0, pelana: true, toren: false, pagar: false, kanopi: true },
  { lebar: 2.95, dalam: 4.0, tinggi: 2.0, atap: 1.3, pelana: false, toren: false, pagar: true, kanopi: false },
  { lebar: 3.2, dalam: 3.8, tinggi: 2.2, atap: 1.2, pelana: false, toren: true, pagar: true, kanopi: true },
];

/** Muka rumah di z = 0, badan rumah mundur ke z negatif, teras maju ke arah jalan. */
export function rumah(r: Rakitan, kaca: Rakitan, x: number, d: RupaRumah, cermin: boolean) {
  const s = cermin ? -1 : 1;
  const a = d.lebar / 2;
  r.balok(W.kertasTeduh, d.lebar + 0.2, 0.16, d.dalam + 1.1, x, 0, -d.dalam / 2 + 0.45);
  r.balok(W.kertas, d.lebar, d.tinggi, d.dalam, x, 0.16, -d.dalam / 2);
  // Pintu, jendela, dan kusennya.
  r.balok(W.kusen, 0.78, 1.5, 0.08, x + s * a * 0.42, 0.16, 0.02).balok(W.pintu, 0.6, 1.4, 0.1, x + s * a * 0.42, 0.16, 0.04);
  r.balok(W.kusen, 1.14, 0.94, 0.08, x - s * a * 0.4, 0.72, 0.02);
  kaca.balok('#ffffff', 0.44, 0.76, 0.06, x - s * a * 0.4 - 0.25, 0.81, 0.06).balok('#ffffff', 0.44, 0.76, 0.06, x - s * a * 0.4 + 0.25, 0.81, 0.06);
  kaca.balok('#ffffff', 0.06, 0.62, 0.8, x - a - 0.01, 0.95, -d.dalam * 0.55);
  r.balok(W.kusen, 0.05, 0.8, 1, x - a - 0.005, 0.86, -d.dalam * 0.55);
  if (d.kanopi) {
    r.tambah(new BoxGeometry(d.lebar * 0.96, 0.07, 1.05), W.kertasTeduh, x, 1.9, 0.44, new Euler(0.16, 0, 0));
    for (const i of [-1, 1]) r.balok(W.kusen, 0.08, 1.66, 0.08, x + i * a * 0.86, 0.16, 0.84);
  }
  if (d.pagar) {
    r.balok(W.kertas, d.lebar * 0.46, 0.5, 0.1, x - s * a * 0.5, 0.16, 0.98).balok(W.kertas, d.lebar * 0.14, 0.5, 0.1, x + s * a * 0.86, 0.16, 0.98);
    r.balok(W.kusen, d.lebar * 0.46, 0.06, 0.14, x - s * a * 0.5, 0.66, 0.98);
  }
  if (d.toren) {
    const [tx, tz] = [x + s * a * 0.62, -d.dalam * 0.86];
    const y = d.tinggi + 0.16;
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) r.balok(W.kusen, 0.06, 1.35, 0.06, tx + i * 0.26, y, tz + j * 0.26);
    r.balok(W.kusen, 0.72, 0.06, 0.72, tx, y + 1.35, tz).tambah(new CylinderGeometry(0.34, 0.34, 0.72, 20), W.kertas, tx, y + 1.77, tz).tambah(new ConeGeometry(0.34, 0.16, 20), W.kertasTeduh, tx, y + 2.21, tz);
  }
  // Pot tanaman di teras.
  r.tambah(new CylinderGeometry(0.14, 0.1, 0.22, 10), W.kusen, x - s * a * 0.88, 0.27, 0.66).tambah(new IcosahedronGeometry(0.24, 0), W.daun, x - s * a * 0.88, 0.56, 0.66);
}

export function pohon(r: Rakitan, x: number, z: number, t: number) {
  r.tambah(new CylinderGeometry(0.07, 0.1, t, 7), W.kusen, x, t / 2, z);
  r.tambah(new IcosahedronGeometry(t * 0.42, 1), W.daun, x, t * 1.15, z, new Euler(0.4, 0.3, 0), new Vector3(1, 0.92, 1));
  r.tambah(new IcosahedronGeometry(t * 0.3, 1), W.daunTua, x + t * 0.3, t * 0.92, z + t * 0.14);
}

/** Tekstur plang nama gang. Hurufnya sama dengan plang di aplikasi. */
export function plang(tulisan: string, lebar: number, tinggi: number): Mesh {
  const k = document.createElement('canvas');
  k.width = 1024;
  k.height = Math.round((1024 * tinggi) / lebar);
  const c = k.getContext('2d')!;
  c.fillStyle = W.hutan;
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
  return new Mesh(new PlaneGeometry(lebar, tinggi), new MeshBasicMaterial({ map: t }));
}

/** Satu gang utuh di atas alasnya. Titik x nol ada di tengah gang. */
export function gang(nama: string, jumlah: number, jarak: number, mulaiRupa: number, kaca: Material, kertas: Material): { grup: Group; atap: Mesh[]; x: number[]; puncak: number[]; panjang: number } {
  const grup = new Group();
  const r = new Rakitan();
  const k = new Rakitan();
  const panjang = jumlah * jarak + 3.4;
  const geser = 0.9;
  r.balok(W.alas, panjang, 0.3, 12.2, 0, -0.3, 0.5).balok(W.sisiAlas, panjang, 0.55, 12.2, 0, -0.85, 0.5);
  r.balok(W.jalan, panjang, 0.02, 3.3, 0, 0, 2.95).balok(W.kertas, panjang, 0.07, 0.14, 0, 0, 1.24).balok(W.kertas, panjang, 0.07, 0.14, 0, 0, 4.66);
  for (let x = -panjang / 2 + 1; x < panjang / 2 - 0.4; x += 1.9) r.balok(W.marka, 0.85, 0.015, 0.1, x, 0.02, 2.95);

  const posisi: number[] = [];
  const puncak: number[] = [];
  const daftarAtap: Mesh[] = [];
  for (let i = 0; i < jumlah; i++) {
    const d = RUPA_RUMAH[(i + mulaiRupa) % RUPA_RUMAH.length]!;
    const x = (i - (jumlah - 1) / 2) * jarak + geser;
    rumah(r, k, x, d, i % 2 === 1);
    const m = new Mesh(atap(d.lebar + 0.5, d.dalam + 0.5, d.atap, d.pelana), new MeshLambertMaterial({ color: W.kertas }));
    m.position.set(x, d.tinggi + 0.16, -d.dalam / 2);
    m.castShadow = true;
    m.receiveShadow = true;
    grup.add(m);
    daftarAtap.push(m);
    posisi.push(x);
    puncak.push(d.tinggi + d.atap * 0.62);
  }
  // Tiang listrik, kabel, pohon, dan tanaman di seberang.
  const tiang = posisi.filter((_, i) => i % 2 === 0).map((x) => x + jarak / 2);
  for (const x of tiang) r.tambah(new CylinderGeometry(0.06, 0.08, 4.7, 8), W.kusen, x, 2.35, 1.06).balok(W.kusen, 0.07, 0.07, 0.9, x, 4.35, 1.06);
  for (let i = 0; i < tiang.length - 1; i++) {
    const [a, b] = [tiang[i]!, tiang[i + 1]!];
    for (const z of [0.68, 1.44]) for (let n = 0; n < 8; n++) {
      const lengkung = (t: number) => 4.4 - Math.sin(t * Math.PI) * 0.42;
      const [x1, x2] = [a + ((b - a) * n) / 8, a + ((b - a) * (n + 1)) / 8];
      const [y1, y2] = [lengkung(n / 8), lengkung((n + 1) / 8)];
      r.tambah(new BoxGeometry(Math.hypot(x2 - x1, y2 - y1), 0.025, 0.025), W.kabel, (x1 + x2) / 2, (y1 + y2) / 2, z, new Euler(0, 0, Math.atan2(y2 - y1, x2 - x1)));
    }
  }
  const tepi = panjang / 2;
  pohon(r, tepi - 1, -3.9, 2.5);
  pohon(r, -tepi + 1.1, -4.2, 2.1);
  for (let i = 0; i < jumlah * 2; i++) {
    const x = -tepi + 2.6 + i * ((panjang - 4) / (jumlah * 2));
    if (i % 5 === 3) continue;
    r.balok(W.kertasTeduh, 1.15, 0.3, 0.5, x, 0, 5.45).tambah(new IcosahedronGeometry(0.34, 0), i % 2 ? W.daun : W.daunTua, x - 0.28, 0.48, 5.45, new Euler(i, i * 2, 0)).tambah(new IcosahedronGeometry(0.28, 0), W.daun, x + 0.3, 0.45, 5.45, new Euler(i * 2, i, 0));
  }
  // Gapura di mulut gang.
  const gx = -tepi + 0.75;
  for (const z of [0.95, 4.95]) r.balok(W.kertas, 0.5, 3.5, 0.5, gx, 0, z).balok(W.kusen, 0.64, 0.14, 0.64, gx, 3.5, z).balok(W.kertasTeduh, 0.66, 0.5, 0.66, gx, 0, z);
  r.balok(W.kertas, 0.34, 1.12, 4.5, gx, 3.62, 2.95);
  const p = plang(nama, 4, 0.94);
  p.position.set(gx - 0.18, 4.18, 2.95);
  p.rotation.y = -Math.PI / 2;
  grup.add(r.jadi(kertas), k.jadi(kaca, false), p);
  return { grup, atap: daftarAtap, x: posisi, puncak, panjang };
}

/** Pickup dari logo, menghadap x positif. Titik nol di tengah, di permukaan jalan. */
export function pickup(bahan: Material): Group {
  const r = new Rakitan();
  const kabin = new Shape();
  kabin.moveTo(0, 0.42); kabin.lineTo(0, 1.52); kabin.lineTo(0.86, 1.52); kabin.lineTo(1.22, 0.98); kabin.lineTo(1.72, 0.9); kabin.lineTo(1.78, 0.42); kabin.closePath();
  r.tambah(new ExtrudeGeometry(kabin, { depth: 1.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), W.hijau, 0.02, 0, -0.75);
  r.balok(W.hutan, 2.0, 0.16, 1.56, -0.98, 0.42, 0);
  for (const z of [-0.74, 0.74]) r.balok(W.hijau, 2.0, 0.46, 0.08, -0.98, 0.56, z);
  r.balok(W.hijau, 0.08, 0.46, 1.48, -1.94, 0.56, 0).balok(W.hijau, 0.08, 0.72, 1.48, -0.04, 0.56, 0);
  r.balok(W.gelap, 3.5, 0.12, 1.1, -0.1, 0.3, 0);
  // Kaca, lampu, dan pelat nomor kuning.
  for (const z of [-0.81, 0.81]) r.balok('#dff3e6', 0.62, 0.38, 0.02, 0.5, 0.98, z);
  r.tambah(new BoxGeometry(0.03, 0.56, 1.24), '#dff3e6', 1.09, 1.27, 0, new Euler(0, 0, 0.58));
  for (const z of [-0.52, 0.52]) r.balok('#fff1c9', 0.05, 0.16, 0.26, 1.83, 0.62, z);
  r.balok(W.kuning, 0.04, 0.14, 0.46, -1.99, 0.42, 0);
  for (const [x, z] of [[-1.28, -0.7], [-1.28, 0.7], [1.12, -0.7], [1.12, 0.7]] as const) {
    r.tambah(new CylinderGeometry(0.34, 0.34, 0.26, 22), W.gelap, x, 0.34, z, new Euler(Math.PI / 2, 0, 0));
    r.tambah(new CylinderGeometry(0.15, 0.15, 0.28, 14), '#dde8e1', x, 0.34, z, new Euler(Math.PI / 2, 0, 0));
  }
  const g = new Group();
  g.add(r.jadi(bahan));
  return g;
}

export function bentukKantong(): BufferGeometry {
  const r = new Rakitan();
  r.tambah(new SphereGeometry(0.33, 12, 9), '#ffffff', 0, 0.3, 0, undefined, new Vector3(1, 0.95, 0.88));
  r.tambah(new ConeGeometry(0.15, 0.26, 8), '#ffffff', 0, 0.68, 0, new Euler(Math.PI, 0, 0));
  return r.jadi(new MeshBasicMaterial()).geometry;
}

export function timbangan(bahan: Material): Group {
  const r = new Rakitan();
  r.balok(W.gelap, 1.5, 0.12, 1, 0.1, 0, 0).balok(W.kusen, 1.4, 0.05, 0.9, 0.1, 0.12, 0).balok(W.hutan, 0.1, 1.25, 0.1, 0.72, 0.1, 0);
  r.tambah(new CylinderGeometry(0.32, 0.32, 0.12, 26), W.hutan, 0.72, 1.45, 0, new Euler(Math.PI / 2, 0, 0)).tambah(new CylinderGeometry(0.26, 0.26, 0.14, 26), '#ffffff', 0.72, 1.45, 0, new Euler(Math.PI / 2, 0, 0));
  r.tambah(new BoxGeometry(0.04, 0.22, 0.16), '#a92f1d', 0.77, 1.52, 0, new Euler(0, 0, -0.5));
  const g = new Group();
  g.add(r.jadi(bahan));
  return g;
}

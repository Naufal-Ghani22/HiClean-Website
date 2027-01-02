import {
  Box3, Color, DirectionalLight, Group, HemisphereLight, MathUtils, Mesh, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, Scene,
  ShadowMaterial, Vector2, Vector3, WebGLRenderer, type MeshStandardMaterial, type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { KumpulanBahan } from './bahan';
import { bentukKantong, gang, pickup, timbangan } from './bangunan';

export { hurufRambu } from './bangunan';

const { lerp, smoothstep, clamp } = MathUtils;
const JARAK = 3.7;
export const NOMOR = [1, 3, 5, 7, 9, 11, 13];
const HIJAU = new Color('#3c9a63');
const HIJAU_MUDA = new Color('#b9dcbd');
/** Isi gang selama cerita bergulir. Di halaman pembuka, isinya mengikuti rumah yang diketuk pengunjung. */
const CERITA = [2, 0, 0, 3, 0, 1, 0];
const SARI = 3;
const MAKS = 3;
const JALAN_Z = 2.5;
/** Lensa panjang, supaya maketnya terlihat seperti difoto dari dekat meja. */
const LENSA = 20;

interface Pandang { x: number; y: number; z: number; t: number; ox: number; oy: number }
type Layar = 'lebar' | 'sempit';

interface Kantong { mesh: Mesh; rumah: number; asal: Vector3; ada: number; muat: number; slot: number }

/**
 * Adegan maket. Seluruh keadaannya dihitung dari `langkah` (0 sampai 4, mengikuti gulungan halaman)
 * dan `tanda` (kantong per rumah). Gambar hanya dibuat ulang selama ada yang berubah.
 */
export class Adegan {
  tanda = [2, 0, 0, 0, 0, 1, 0];
  onSiang?: (siang: number) => void;
  lencana: (HTMLElement | null)[] = [];

  private renderer: WebGLRenderer;
  private scene = new Scene();
  private kamera = new PerspectiveCamera(LENSA, 1, 8, 220);
  private matahari = new DirectionalLight('#fff', 2);
  private langit = new HemisphereLight('#fff', '#9dbdac', 1.4);
  private bahan: KumpulanBahan;
  private pantulan: Texture;
  private melati;
  private dahlia;
  private mobil: Group;
  private timbang: Group;
  private kantong: Kantong[] = [];
  private teduh = new ShadowMaterial({ opacity: 0.2, color: '#03130d' });
  private tujuan = 0;
  private langkah = 0;
  private siang = -1;
  private bingkai = 0;
  private terakhir = 0;
  private tampak = true;
  private ukuran = { w: 1, h: 1 };
  private lari: { t: number; selesai: (h: { rumah: number; kantong: number }) => void; angkut: Set<number>; rumah: number; kantong: number } | null = null;
  private goyang = new Vector2();
  private goyangTujuan = new Vector2();
  private v = new Vector3();

  constructor(private kanvas: HTMLCanvasElement, private tenang: boolean) {
    this.renderer = new WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.toneMapping = NeutralToneMapping;
    const pmrem = new PMREMGenerator(this.renderer);
    const ruang = new RoomEnvironment();
    this.pantulan = pmrem.fromScene(ruang, 0.04).texture;
    this.scene.environment = this.pantulan;
    ruang.dispose();
    pmrem.dispose();
    this.bahan = new KumpulanBahan(Math.min(8, this.renderer.capabilities.getMaxAnisotropy()), () => this.minta());

    this.melati = gang('GANG MELATI', 7, JARAK, 0, this.bahan);
    this.dahlia = gang('GANG DAHLIA', 5, JARAK, 3, this.bahan);
    this.dahlia.grup.position.x = this.melati.panjang / 2 + this.dahlia.panjang / 2 + 1.2;
    this.mobil = pickup(this.bahan);
    this.mobil.position.set(-40, 0.02, JALAN_Z);
    this.timbang = timbangan(this.bahan);
    this.timbang.position.set(this.melati.x[SARI]! - 0.75, 0.02, 2.35);

    const bentuk = bentukKantong();
    let slot = 0;
    NOMOR.forEach((_, i) => {
      for (let n = 0; n < MAKS; n++) {
        const mesh = new Mesh(bentuk, this.bahan.kantong);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.rotation.y = i * 1.7 + n * 2.1;
        this.kantong.push({ mesh, rumah: i, asal: new Vector3(this.melati.x[i]! - 0.95 + n * 0.68, 0.02, 1.62 + (n % 2) * 0.2), ada: 0, muat: 0, slot: slot++ });
        this.scene.add(mesh);
      }
    });

    const meja = new Mesh(new PlaneGeometry(160, 80), this.teduh);
    meja.rotation.x = -Math.PI / 2;
    meja.position.y = -0.86;
    meja.receiveShadow = true;
    const m = this.matahari;
    m.castShadow = true;
    m.shadow.mapSize.set(2048, 2048);
    m.shadow.radius = 3;
    m.shadow.bias = -0.0006;
    m.shadow.normalBias = 0.03;
    Object.assign(m.shadow.camera, { left: -26, right: 26, top: 18, bottom: -18, near: 1, far: 90 });
    this.scene.add(this.melati.grup, this.dahlia.grup, this.mobil, this.timbang, meja, m, m.target, this.langit);
    this.aturUkuran();
  }

  /* ---------- masukan dari halaman ---------- */

  aturLangkah(s: number) {
    if (s === this.tujuan) return;
    this.tujuan = s;
    if (this.lari && s > 0.35) this.hentikanLari();
    this.minta();
  }

  aturTanda(i: number, n: number) { this.tanda[i] = n; this.minta(); }

  aturTampak(t: boolean) { this.tampak = t; if (t) this.minta(); }

  geser(x: number, y: number) { if (this.tenang) return; this.goyangTujuan.set(x, y); this.minta(); }

  /** Rumah di bawah titik layar, atau -1. */
  rumahDi(x: number, y: number): number {
    const k = new Raycaster();
    k.setFromCamera(new Vector2((x / this.ukuran.w) * 2 - 1, 1 - (y / this.ukuran.h) * 2), this.kamera);
    let dekat = -1;
    let jarak = Infinity;
    this.melati.x.forEach((px, i) => {
      const kena = k.ray.intersectBox(new Box3(new Vector3(px - 1.75, 0, -4.2), new Vector3(px + 1.75, 3.6, 1)), this.v);
      const d = kena ? kena.distanceTo(k.ray.origin) : Infinity;
      if (d < jarak) { jarak = d; dekat = i; }
    });
    return dekat;
  }

  /** Pickup melewati gang dan mengangkut semua yang ditandai. Tetap lewat walaupun tidak ada tanda. */
  lewat(): Promise<{ rumah: number; kantong: number }> {
    this.hentikanLari();
    return new Promise((selesai) => { this.lari = { t: 0, selesai, angkut: new Set(), rumah: 0, kantong: 0 }; this.minta(); });
  }

  aturUkuran() {
    const w = this.kanvas.clientWidth || 1;
    const h = this.kanvas.clientHeight || 1;
    this.ukuran = { w, h };
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.75));
    this.renderer.setSize(w, h, false);
    this.minta();
  }

  buang() {
    cancelAnimationFrame(this.bingkai);
    this.scene.traverse((o) => { if (o instanceof Mesh) o.geometry.dispose(); });
    this.bahan.buang();
    this.pantulan.dispose();
    this.renderer.dispose();
  }

  /* ---------- perputaran gambar ---------- */

  private hentikanLari() {
    if (!this.lari) return;
    const l = this.lari;
    this.lari = null;
    l.selesai({ rumah: l.rumah, kantong: l.kantong });
  }

  private minta() {
    if (this.bingkai || !this.tampak) return;
    this.terakhir = performance.now();
    this.bingkai = requestAnimationFrame(this.gambar);
  }

  private gambar = (kini: number) => {
    this.bingkai = 0;
    const dt = Math.min((kini - this.terakhir) / 1000, 0.05);
    this.terakhir = kini;
    const bergerak = this.hitung(Math.max(dt, 0.001));
    this.renderer.render(this.scene, this.kamera);
    if (bergerak && this.tampak) this.bingkai = requestAnimationFrame(this.gambar);
  };

  /** Posisi x pickup untuk satu langkah cerita. */
  private xMobil(s: number): number {
    const berhenti = this.melati.x[SARI]! + 2.15;
    const akhir = this.dahlia.grup.position.x + 0.6;
    if (s < 2.2) return lerp(-this.melati.panjang / 2 - 15, berhenti, smoothstep(s, 1.25, 1.95));
    return lerp(berhenti, akhir, smoothstep(s, 3.25, 3.95));
  }

  private pandang(i: number, l: Layar): Pandang {
    const sari = this.melati.x[SARI]!;
    const d = this.dahlia.grup.position.x;
    const P: Record<Layar, Pandang[]> = {
      lebar: [
        { x: 0.6, y: 0.6, z: 0.4, t: 22.5, ox: 0.4, oy: -0.25 },
        { x: sari, y: 0.9, z: 0.4, t: 9.5, ox: 0.3, oy: -0.04 },
        { x: sari - 1.5, y: 0.8, z: 1, t: 14, ox: 0.28, oy: -0.06 },
        { x: sari + 0.6, y: 0.8, z: 1.6, t: 8.6, ox: 0.3, oy: -0.06 },
        { x: d - 1.8, y: 0.8, z: 0.8, t: 16.5, ox: 0.34, oy: -0.06 },
      ],
      sempit: [
        { x: -4.4, y: 0.6, z: 0.6, t: 29, ox: 0, oy: -0.45 },
        { x: sari, y: 0.9, z: 0.4, t: 14, ox: 0, oy: 0.3 },
        { x: sari + 0.7, y: 0.8, z: 1.2, t: 20, ox: 0, oy: 0.3 },
        { x: sari + 1, y: 0.8, z: 1.6, t: 15.5, ox: 0, oy: 0.46 },
        { x: d - 2.2, y: 0.8, z: 0.8, t: 24, ox: 0, oy: 0.28 },
      ],
    };
    return P[l][i]!;
  }

  private hitung(dt: number): boolean {
    let bergerak = false;
    const dekati = (a: number, b: number, laju: number, eps = 0.0008) => {
      if (this.tenang || Math.abs(a - b) < eps) return b;
      bergerak = true;
      return lerp(a, b, 1 - Math.exp(-laju * dt));
    };
    const sasaran = this.tenang ? Math.round(this.tujuan) : this.tujuan;
    const s = (this.langkah = dekati(this.langkah, sasaran, 7));
    const pembuka = s < 0.5;

    // Kamera: diam sebentar di tiap langkah, lalu berpindah halus.
    const { w, h } = this.ukuran;
    const layar: Layar = w / h < 0.9 ? 'sempit' : 'lebar';
    const i = clamp(Math.floor(s), 0, 3);
    const f = smoothstep(s - i, 0.12, 0.88);
    const [A, B] = [this.pandang(i, layar), this.pandang(i + 1, layar)];
    const c = { x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f), z: lerp(A.z, B.z, f), t: lerp(A.t, B.t, f), ox: lerp(A.ox, B.ox, f), oy: lerp(A.oy, B.oy, f) };
    const rasio = w / h;
    // Di layar yang hampir persegi, mundur sedikit supaya gangnya tetap terlihat.
    const t = layar === 'lebar' ? c.t * clamp(1.5 / rasio, 1, 1.45) : c.t;
    this.goyang.set(dekati(this.goyang.x, this.goyangTujuan.x, 4, 0.003), dekati(this.goyang.y, this.goyangTujuan.y, 4, 0.003));
    const az = MathUtils.degToRad(-40 + this.goyang.x * 2.4);
    const el = MathUtils.degToRad(33 - this.goyang.y * 1.4);
    const k = this.kamera;
    const jauh = t / 2 / Math.tan(MathUtils.degToRad(LENSA / 2));
    k.position.set(c.x + Math.sin(az) * Math.cos(el) * jauh, c.y + Math.sin(el) * jauh, c.z + Math.cos(az) * Math.cos(el) * jauh);
    k.lookAt(c.x, c.y, c.z);
    k.aspect = rasio;
    // Maketnya digeser ke samping teks tanpa mengubah sudut pandang.
    k.setViewOffset(w, h, (-c.ox * w) / 2, (c.oy * h) / 2, w, h);
    k.updateMatrixWorld();

    // Cahaya: sore hangat menjadi pagi terang.
    const siang = smoothstep(s, 1.15, 1.7);
    if (siang !== this.siang) {
      this.siang = siang;
      this.matahari.color.set('#ffc98a').lerp(new Color('#fff6e6'), siang);
      this.matahari.intensity = lerp(3.6, 3.5, siang);
      this.langit.color.set('#cfe3ea').lerp(new Color('#eaf6ff'), siang);
      this.langit.groundColor.set('#4b5a45').lerp(new Color('#8f9a80'), siang);
      this.langit.intensity = lerp(0.85, 1.15, siang);
      this.scene.environmentIntensity = lerp(0.34, 0.5, siang);
      this.bahan.kaca.color.set('#ffd08a').lerp(new Color('#5f7f86'), siang);
      this.bahan.kaca.emissiveIntensity = lerp(1.5, 0, siang);
      this.teduh.opacity = lerp(0.42, 0.26, siang);
      this.onSiang?.(siang);
    }
    this.matahari.target.position.set(c.x, 0, 0);
    this.matahari.position.set(c.x + lerp(-24, -15, siang), lerp(15, 30, siang), lerp(19, 20, siang));

    // Pickup.
    let xm: number;
    if (this.lari) {
      const l = this.lari;
      l.t += this.tenang ? 1 : dt / 5.4;
      const ujung = this.melati.panjang / 2;
      xm = lerp(-ujung - 9, ujung + 16, Math.min(l.t, 1));
      this.melati.x.forEach((px, n) => {
        if ((this.tanda[n] ?? 0) > 0 && !l.angkut.has(n) && xm > px + 1.9) { l.angkut.add(n); l.rumah += 1; l.kantong += this.tanda[n]!; }
      });
      bergerak = true;
    } else xm = pembuka ? -60 : this.xMobil(s);
    this.mobil.position.x = xm;
    this.mobil.visible = xm > -40;
    this.mobil.position.y = 0.02 + (this.lari && !this.tenang ? Math.abs(Math.sin(xm * 2.3)) * 0.025 : 0);

    // Kantong: muncul di depan rumah, lalu berpindah ke bak.
    const menimbang = smoothstep(s, 2.35, 2.6);
    for (const q of this.kantong) {
      const n = q.slot % MAKS;
      const jumlah = pembuka ? this.tanda[q.rumah]! : CERITA[q.rumah]!;
      const tampil = q.rumah === SARI && !pembuka ? (s > 0.62 + n * 0.1 ? 1 : 0) : n < jumlah ? 1 : 0;
      const diangkut = this.lari ? this.lari.angkut.has(q.rumah) : !pembuka && (q.rumah === SARI ? s > 3.08 + n * 0.03 : xm > this.melati.x[q.rumah]! + 1.9);
      q.ada = dekati(q.ada, tampil, 11);
      q.muat = dekati(q.muat, diangkut ? 1 : 0, 6);
      const m = q.mesh;
      m.visible = q.ada > 0.01;
      const u = q.slot % 6;
      const bak = this.v.set(xm - 1.62 + (u % 3) * 0.62, 0.6 + Math.floor((q.slot % 12) / 6) * 0.42, JALAN_Z - 0.34 + Math.floor(u / 3) * 0.66);
      let { x, y, z } = q.asal;
      if (q.rumah === SARI && menimbang > 0) {
        x = lerp(x, this.timbang.position.x - 0.3 + n * 0.3, menimbang);
        y = lerp(y, 0.2 + (n === 1 ? 0.3 : 0), menimbang) + Math.sin(menimbang * Math.PI) * 0.5;
        z = lerp(z, 2.3 + (n % 2) * 0.12, menimbang);
      }
      m.position.set(lerp(x, bak.x, q.muat), lerp(y, bak.y, q.muat) + Math.sin(q.muat * Math.PI) * 0.9, lerp(z, bak.z, q.muat));
      m.scale.setScalar(Math.max(q.ada, 0.001) * (1 + Math.sin(q.ada * Math.PI) * 0.25));
    }
    const ts = smoothstep(s, 2.1, 2.35) * (1 - smoothstep(s, 3.16, 3.3));
    this.timbang.visible = ts > 0.01;
    this.timbang.scale.setScalar(Math.max(ts, 0.001));

    // Genteng hijau berarti menandai, hijau muda berarti sudah diangkut.
    this.melati.atap.forEach((a, n) => {
      const isi = this.kantong.filter((q) => q.rumah === n);
      const ada = isi.reduce((j, q) => Math.max(j, q.ada), 0);
      const muat = isi.reduce((j, q) => Math.max(j, q.muat * q.ada), 0);
      (a.mesh.material as MeshStandardMaterial).color.copy(a.asal).lerp(HIJAU, ada).lerp(HIJAU_MUDA, muat);
    });

    this.letakkanLencana();
    if (this.lari && this.lari.t >= 1) {
      NOMOR.forEach((_, n) => { this.tanda[n] = 0; });
      this.kantong.forEach((q) => { if (q.muat > 0.5) { q.ada = 0; q.muat = 0; } });
      this.hentikanLari();
      bergerak = true;
    }
    return bergerak;
  }

  /** Nomor rumah adalah tombol HTML yang mengikuti puncak atap, jadi bisa dicapai dengan papan ketik. */
  private letakkanLencana() {
    this.melati.x.forEach((x, n) => {
      const el = this.lencana[n];
      if (!el) return;
      this.v.set(x, this.melati.puncak[n]! + 0.35, -1.35).project(this.kamera);
      el.style.transform = `translate(${((this.v.x + 1) / 2) * this.ukuran.w}px, ${((1 - this.v.y) / 2) * this.ukuran.h}px) translate(-50%, -50%)`;
    });
  }
}

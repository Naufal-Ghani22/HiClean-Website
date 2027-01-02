import {
  Color, MeshPhysicalMaterial, MeshStandardMaterial, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader, Vector2, type Material,
} from 'three';

/** Jenis permukaan di maket. Setiap jenis punya tekstur foto sendiri, ukurannya dalam meter supaya skalanya benar. */
export type Jenis = 'plester' | 'aspal' | 'paving' | 'beton' | 'rumput' | 'kayu' | 'logam' | 'cat' | 'daun' | 'mengilap' | 'polos';

interface Resep { berkas?: string; meter?: number; kasar: number; logam?: number; timbul?: number }
const RESEP: Record<Jenis, Resep> = {
  plester: { berkas: 'plester', meter: 2.4, kasar: 0.92, timbul: 0.55 },
  aspal: { berkas: 'aspal', meter: 3.4, kasar: 0.94, timbul: 0.9 },
  paving: { berkas: 'paving', meter: 1.9, kasar: 0.9, timbul: 1 },
  beton: { berkas: 'beton', meter: 1.8, kasar: 0.9, timbul: 0.9 },
  rumput: { berkas: 'rumput', meter: 2.2, kasar: 1, timbul: 1.2 },
  kayu: { kasar: 0.62 },
  logam: { kasar: 0.42, logam: 0.55 },
  cat: { kasar: 0.34, logam: 0.05 },
  daun: { kasar: 0.78 },
  mengilap: { kasar: 0.08, logam: 0.25 },
  polos: { kasar: 0.8 },
};

export const METER_GENTENG = 2.1;
/** Besar satu ulangan tekstur, dipakai saat menghitung koordinatnya di geometri. */
export const meter = (j: Jenis) => RESEP[j].meter ?? 1;

/** Semua bahan maket. Warnanya langsung tampil, teksturnya menyusul begitu selesai diunduh. */
export class KumpulanBahan {
  readonly bahan = {} as Record<Jenis, MeshStandardMaterial>;
  readonly kaca: MeshPhysicalMaterial;
  readonly kantong: MeshStandardMaterial;
  private genteng: MeshStandardMaterial[] = [];
  private tekstur: Texture[] = [];
  private muat = new TextureLoader();

  constructor(private tajam: number, private ubah: () => void) {
    for (const j of Object.keys(RESEP) as Jenis[]) {
      const r = RESEP[j];
      const m = j === 'cat'
        ? new MeshPhysicalMaterial({ vertexColors: true, roughness: r.kasar, metalness: r.logam, clearcoat: 1, clearcoatRoughness: 0.14 })
        : new MeshStandardMaterial({ vertexColors: true, roughness: r.kasar, metalness: r.logam ?? 0 });
      if (r.berkas) {
        m.map = this.ambil(r.berkas, true);
        m.normalMap = this.ambil(`${r.berkas}-normal`, false);
        m.normalScale = new Vector2(r.timbul, r.timbul);
      }
      this.bahan[j] = m;
    }
    this.kaca = new MeshPhysicalMaterial({ color: '#93b3a3', roughness: 0.12, metalness: 0.1, clearcoat: 1, emissive: '#ffb648', emissiveIntensity: 0 });
this.kantong = new MeshStandardMaterial({ color: '#f5c531', vertexColors: true, roughness: 0.42, normalMap: this.ambil('plester-normal', false), normalScale: new Vector2(0.8, 0.8) });
  }

  /** Satu bahan per atap, karena warnanya berubah sendiri-sendiri saat rumahnya menandai. */
  atap(): MeshStandardMaterial {
    const pertama = this.genteng[0];
    const m = new MeshStandardMaterial({
      map: pertama?.map ?? this.ambil('genteng', true), normalMap: pertama?.normalMap ?? this.ambil('genteng-normal', false),
      normalScale: new Vector2(0.9, 0.9), roughness: 0.82, color: new Color('#c9633a'),
    });
    this.genteng.push(m);
    return m;
  }

  buang() {
    this.tekstur.forEach((t) => t.dispose());
    ([...Object.values(this.bahan), ...this.genteng, this.kaca, this.kantong] as Material[]).forEach((b) => b.dispose());
  }

  private ambil(nama: string, warna: boolean): Texture {
    const t = this.muat.load(`/tekstur/${nama}.webp`, this.ubah);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.colorSpace = warna ? SRGBColorSpace : NoColorSpace;
    t.anisotropy = this.tajam;
    this.tekstur.push(t);
    return t;
  }
}

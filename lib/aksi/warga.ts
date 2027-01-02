'use server';
import { z } from 'zod';
import { rupiah } from '../angka.ts';
import { masihBisaMenandai } from '../kunjungan.ts';
import { sebutHari } from '../waktu.ts';
import { beres, gagal, kerjakan, Tolak, type Hasil } from './hasil.ts';
import { noRumah, salahPertama, uuid } from './periksa.ts';
import type { Kueri } from '../db/index.ts';
import type { Pengguna } from '../sesi.ts';

const isianTanda = z.object({
  kunjungan: uuid, kantong: z.number().int().min(0).max(20), jenis: z.array(uuid).max(20),
  bantu: z.boolean().default(false), titip: noRumah.nullable().default(null),
  catatan: z.string().trim().max(120, 'Catatan paling panjang 120 huruf.').default(''),
});

async function pastikanTerbuka(q: Kueri, p: Pengguna, kunjunganId: string): Promise<string> {
  const [k] = await q<{ tanggal: string }>`select tanggal::text from kunjungan where id = ${kunjunganId} and gang_id = ${p.gang_id}`;
  if (!k) throw new Tolak('Jadwal ini tidak ditemukan.');
  if (!masihBisaMenandai(k.tanggal, p.sekarang)) throw new Tolak('Batas menandai sudah lewat. Barangmu tetap bisa diserahkan saat pengepul datang.');
  return k.tanggal;
}

/** Menandai ada barang. `kantong` 0 berarti minggu ini kosong. */
export async function tandai(isi: z.input<typeof isianTanda>): Promise<Hasil> {
  const d = isianTanda.safeParse(isi);
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('warga', async (q, p) => {
    const tanggal = await pastikanTerbuka(q, p, d.data.kunjungan);
    const { kantong, titip } = d.data;
    if (kantong && titip) {
      if (titip === p.no_rumah) return gagal('Itu nomor rumahmu sendiri. Isi nomor tetangga yang dititipi.', 'titip');
      const [g] = await q<{ jumlah_rumah: number }>`select jumlah_rumah from gang where id = ${p.gang_id}`;
      if (titip > (g?.jumlah_rumah ?? 0)) return gagal(`Nomor rumah di gang ini sampai ${g?.jumlah_rumah}.`, 'titip');
    }
    const jenis = JSON.stringify(kantong ? d.data.jenis : []);
    await q`insert into tanda_ada (kunjungan_id, warga_id, kantong, jenis_perkiraan, bantu_angkat, titip_no, catatan, dibuat)
      values (${d.data.kunjungan}, ${p.id}, ${kantong}, array(select jsonb_array_elements_text(${jenis}::text::jsonb)::uuid),
        ${kantong > 0 && d.data.bantu}, ${kantong ? titip : null}, ${kantong ? d.data.catatan : ''}, ${p.sekarang})
      on conflict (kunjungan_id, warga_id) do update set kantong = excluded.kantong, jenis_perkiraan = excluded.jenis_perkiraan,
        bantu_angkat = excluded.bantu_angkat, titip_no = excluded.titip_no, catatan = excluded.catatan, dibuat = excluded.dibuat`;
    return beres(d.data.kantong ? `Tertandai untuk ${sebutHari(tanggal, p.hariIni)}` : 'Dicatat, minggu ini kosong');
  });
}

export async function batalkanTanda(kunjunganId: string): Promise<Hasil> {
  if (!uuid.safeParse(kunjunganId).success) return gagal('Jadwal ini tidak ditemukan.');
  return kerjakan('warga', async (q, p) => {
    await pastikanTerbuka(q, p, kunjunganId);
    await q`delete from tanda_ada where kunjungan_id = ${kunjunganId} and warga_id = ${p.id}`;
    return beres('Tanda dibatalkan');
  });
}

export async function bukaNota(id: string): Promise<void> {
  if (!uuid.safeParse(id).success) return;
  await kerjakan('warga', async (q, p) => {
    await q`select tandai_nota_dibuka(${id}, ${p.sekarang})`;
    return beres();
  });
}

const isianLaporan = z.object({
  setoran: uuid,
  hal: z.enum(['berat', 'harga', 'uang', 'lainnya'], 'Pilih dulu apa yang tidak cocok.'),
  isi: z.string().trim().max(300, 'Penjelasan paling panjang 300 huruf.'),
});

export async function laporkan(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = isianLaporan.safeParse({ setoran: form.get('setoran'), hal: form.get('hal') ?? undefined, isi: form.get('isi') ?? '' });
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('warga', async (q, p) => {
    const ada = await q`insert into laporan (setoran_id, hal, isi, dibuat) values (${d.data.setoran}, ${d.data.hal}, ${d.data.isi}, ${p.sekarang})
      on conflict (setoran_id) do nothing returning id`;
    if (!ada.length) return gagal('Nota ini sudah pernah kamu laporkan.');
    return beres('Terkirim ke pengelola RT');
  });
}

/** Warga menyatakan berat, harga, dan uangnya cocok. Setelah itu nota tidak bisa dibatalkan persetujuannya. */
export async function setujuiNota(id: string): Promise<Hasil> {
  if (!uuid.safeParse(id).success) return gagal('Nota ini tidak ditemukan.');
  return kerjakan('warga', async (q, p) => {
    const [b] = await q<{ ya: boolean }>`select setujui_nota(${id}, ${p.sekarang}) as ya`;
    return b?.ya ? beres('Nota disetujui') : gagal('Nota ini sudah disetujui atau laporannya masih diperiksa.');
  });
}

/** Sedekah baru menambah kas setelah pengelola menerima uangnya. */
export async function sedekahkan(setoranId: string, jumlah: number): Promise<Hasil> {
  const d = z.object({ id: uuid, jumlah: z.number().int().min(500, 'Sedekah mulai dari Rp500.') }).safeParse({ id: setoranId, jumlah });
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('warga', async (q, p) => {
    const ada = await q`insert into kas_gang (gang_id, setoran_id, jumlah, dibuat) values (${p.gang_id}, ${d.data.id}, ${d.data.jumlah}, ${p.sekarang})
      on conflict (setoran_id) do nothing returning id`;
    return ada.length ? beres(`${rupiah(d.data.jumlah)} dicatat. Serahkan uangnya ke pengelola.`) : gagal('Nota ini sudah pernah disedekahkan.');
  });
}

export async function batalSedekah(setoranId: string): Promise<Hasil> {
  if (!uuid.safeParse(setoranId).success) return gagal('Nota ini tidak ditemukan.');
  return kerjakan('warga', async (q) => {
    const ada = await q`delete from kas_gang where setoran_id = ${setoranId} and diterima_pada is null returning id`;
    return ada.length ? beres('Sedekah dibatalkan') : gagal('Uangnya sudah diterima pengelola.');
  });
}

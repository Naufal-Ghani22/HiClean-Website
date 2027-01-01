'use server';
import { z } from 'zod';
import { masihBisaMenandai } from '../kunjungan.ts';
import { sebutHari } from '../waktu.ts';
import { beres, gagal, kerjakan, Tolak, type Hasil } from './hasil.ts';
import { salahPertama, uuid } from './periksa.ts';
import type { Kueri } from '../db/index.ts';
import type { Pengguna } from '../sesi.ts';

const isianTanda = z.object({ kunjungan: uuid, kantong: z.number().int().min(0).max(20), jenis: z.array(uuid).max(20) });

async function pastikanTerbuka(q: Kueri, p: Pengguna, kunjunganId: string): Promise<string> {
  const [k] = await q<{ tanggal: string }>`select tanggal::text from kunjungan where id = ${kunjunganId} and gang_id = ${p.gang_id}`;
  if (!k) throw new Tolak('Jadwal ini tidak ditemukan.');
  if (!masihBisaMenandai(k.tanggal, p.sekarang)) throw new Tolak('Batas menandai sudah lewat. Barangmu tetap bisa diserahkan saat pengepul datang.');
  return k.tanggal;
}

/** Menandai ada barang. `kantong` 0 berarti minggu ini kosong. */
export async function tandai(isi: { kunjungan: string; kantong: number; jenis: string[] }): Promise<Hasil> {
  const d = isianTanda.safeParse(isi);
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('warga', async (q, p) => {
    const tanggal = await pastikanTerbuka(q, p, d.data.kunjungan);
    const jenis = JSON.stringify(d.data.kantong ? d.data.jenis : []);
    await q`insert into tanda_ada (kunjungan_id, warga_id, kantong, jenis_perkiraan, dibuat)
      values (${d.data.kunjungan}, ${p.id}, ${d.data.kantong}, array(select jsonb_array_elements_text(${jenis}::text::jsonb)::uuid), ${p.sekarang})
      on conflict (kunjungan_id, warga_id) do update set kantong = excluded.kantong, jenis_perkiraan = excluded.jenis_perkiraan, dibuat = excluded.dibuat`;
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

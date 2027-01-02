'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { sebagai, sistem } from '../db/index.ts';
import { acakSandi, cocokSandi } from '../sandi.ts';
import { pengguna } from '../sesi.ts';
import { beres, gagal, type Hasil } from './hasil.ts';
import { nama, salahPertama, sandi } from './periksa.ts';

const HABIS = 'Sesi kamu sudah berakhir. Masuk lagi, ya.';

const isianProfil = z.object({ nama, patokan: z.string().trim().max(80, 'Patokan paling panjang 80 huruf.').default('') });

/** Patokan rumah hanya terlihat oleh petugas dan pengelola di wilayah yang sama. */
export async function ubahProfil(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = isianProfil.safeParse({ nama: form.get('nama'), patokan: form.get('patokan') ?? '' });
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  const p = await pengguna();
  if (!p) return gagal(HABIS);
  // Nama tokoh di ruang contoh dipakai untuk berganti peran, jadi tidak ikut berubah.
  await sebagai(p.id, (q) => q`update profil set nama = ${p.contoh ? p.nama : d.data.nama}, patokan = ${d.data.patokan} where id = ${p.id}`);
  revalidatePath('/', 'layout');
  return beres('Perubahan tersimpan');
}

export async function gantiSandi(_: Hasil | null, form: FormData): Promise<Hasil> {
  const p = await pengguna();
  if (!p) return gagal(HABIS);
  const baru = sandi.safeParse(form.get('baru'));
  if (!baru.success) return { ok: false, ...salahPertama(baru.error), salah: 'baru' };
  return sistem(async (q) => {
    const [a] = await q<{ sandi_hash: string }>`select sandi_hash from akun where profil_id = ${p.id}`;
    if (!a) return gagal('Akun contoh tidak memakai kata sandi.');
    if (!(await cocokSandi(String(form.get('lama') ?? ''), a.sandi_hash))) return gagal('Kata sandi sekarang belum cocok.', 'lama');
    await q`update akun set sandi_hash = ${await acakSandi(baru.data)} where profil_id = ${p.id}`;
    return beres('Kata sandi diganti');
  });
}

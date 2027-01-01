'use server';
import { revalidatePath } from 'next/cache';
import { sebagai, sistem } from '../db/index.ts';
import { acakSandi, cocokSandi } from '../sandi.ts';
import { pengguna } from '../sesi.ts';
import { beres, gagal, type Hasil } from './hasil.ts';
import { nama, salahPertama, sandi } from './periksa.ts';

const HABIS = 'Sesi kamu sudah berakhir. Masuk lagi, ya.';

export async function ubahNama(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = nama.safeParse(form.get('nama'));
  if (!d.success) return { ok: false, ...salahPertama(d.error), salah: 'nama' };
  const p = await pengguna();
  if (!p) return gagal(HABIS);
  await sebagai(p.id, (q) => q`update profil set nama = ${d.data} where id = ${p.id}`);
  revalidatePath('/', 'layout');
  return beres('Nama tersimpan');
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

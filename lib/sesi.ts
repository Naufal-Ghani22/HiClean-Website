import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { sistem, type Kueri } from './db/index.ts';
import type { Peran } from './kunjungan.ts';
import { buatToken, sidikToken } from './sandi.ts';
import { siapkanKunjungan } from './siapkan.ts';
import { sekarangContoh, tanggalWib } from './waktu.ts';

const KUKI = 'hc_sesi';
const UMUR_HARI = 30;

export const BERANDA: Record<Peran, string> = { warga: '/warga', pengepul: '/pengepul', pengelola: '/rt' };

export interface Pengguna {
  id: string;
  nama: string;
  peran: Peran;
  no_rumah: number | null;
  patokan: string;
  gang_id: string | null;
  nama_gang: string | null;
  wilayah_id: string;
  nama_wilayah: string;
  kota: string;
  contoh: boolean;
  tanggal_contoh: string | null;
  /** Waktu yang dipakai semua aturan. Di ruang contoh ini jam tiruan. */
  sekarang: Date;
  hariIni: string;
}

export async function bukaSesi(q: Kueri, profilId: string): Promise<string> {
  const token = buatToken();
  await q`delete from sesi where kedaluwarsa < now()`;
  await q`insert into sesi (token_hash, profil_id, kedaluwarsa) values (${sidikToken(token)}, ${profilId}, now() + make_interval(days => ${UMUR_HARI}))`;
  return token;
}

export async function pasangKuki(token: string) {
  (await cookies()).set(KUKI, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && !process.env.HICLEAN_HTTP,
    path: '/', maxAge: UMUR_HARI * 86_400,
  });
}

export async function tutupSesi() {
  const kuki = await cookies();
  const token = kuki.get(KUKI)?.value;
  if (token) await sistem((q) => q`delete from sesi where token_hash = ${sidikToken(token)}`);
  kuki.delete(KUKI);
}

/** Pengguna yang sedang masuk. Dibaca sekali per permintaan. */
export const pengguna = cache(async (): Promise<Pengguna | null> => {
  const token = (await cookies()).get(KUKI)?.value;
  if (!token) return null;
  return sistem(async (q) => {
    const [b] = await q<Omit<Pengguna, 'sekarang' | 'hariIni'> & { waktu_contoh: Date | null; waktu_disetel: Date | null }>`
      select p.id, p.nama, p.peran::text as peran, p.no_rumah, p.patokan, p.gang_id, g.nama as nama_gang, w.id as wilayah_id, w.nama as nama_wilayah,
             w.kota, w.contoh, w.tanggal_contoh::text, w.waktu_contoh, w.waktu_disetel
      from sesi s join profil p on p.id = s.profil_id join wilayah w on w.id = p.wilayah_id left join gang g on g.id = p.gang_id
      where s.token_hash = ${sidikToken(token)} and s.kedaluwarsa > now() and p.aktif`;
    if (!b) return null;
    const { waktu_contoh, waktu_disetel, ...profil } = b;
    const sekarang = waktu_contoh && waktu_disetel ? sekarangContoh(waktu_contoh, waktu_disetel) : new Date();
    const hariIni = tanggalWib(sekarang);
    await siapkanKunjungan(q, b.wilayah_id, hariIni);
    return { ...profil, sekarang, hariIni };
  });
});

/** Penjaga halaman: belum masuk diarahkan ke halaman masuk, salah peran diarahkan ke berandanya. */
export async function wajib(peran: Peran): Promise<Pengguna> {
  const p = await pengguna();
  if (!p) redirect('/masuk');
  if (p.peran !== peran) redirect(BERANDA[p.peran]);
  return p;
}

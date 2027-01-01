'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { bukaRuang } from '../contoh/buka.ts';
import { cariTokoh, hapusRuang, TAHAP, waktuTahap, type Tahap } from '../contoh/ruang.ts';
import { uuidSah } from '../data/umum.ts';
import { sistem } from '../db/index.ts';
import type { Peran } from '../kunjungan.ts';
import { BERANDA, bukaSesi, pasangKuki, pengguna, tutupSesi } from '../sesi.ts';
import { siapkanKunjungan } from '../siapkan.ts';
import { tanggalWib } from '../waktu.ts';

const PERAN: Peran[] = ['warga', 'pengepul', 'pengelola'];
const sahPeran = (x: unknown): Peran => (PERAN.includes(x as Peran) ? (x as Peran) : 'warga');

export async function mulaiContoh(form: FormData) {
  const peran = sahPeran(form.get('peran'));
  const p = await pengguna();
  if (p?.contoh) await pindah(peran, null);
  else await bukaRuang(peran);
  redirect(BERANDA[peran]);
}

/** Berganti tokoh dan, kalau diminta, memajukan jam di ruang contoh yang sama. */
async function pindah(peran: Peran, tahap: Tahap | null) {
  const p = await pengguna();
  if (!p?.contoh || !p.tanggal_contoh) redirect('/coba');
  const rabu = p.tanggal_contoh;
  const token = await sistem(async (q) => {
    if (tahap) {
      const ke = waktuTahap(rabu, tahap);
      // Jam tiruan hanya bisa maju. Untuk mundur, ruangnya diulang dari awal.
      if (ke > p.sekarang) {
        await q`update wilayah set waktu_contoh = ${ke}, waktu_disetel = now() where id = ${p.wilayah_id} and contoh`;
        await siapkanKunjungan(q, p.wilayah_id, tanggalWib(ke));
      }
    }
    const tokoh = await cariTokoh(q, p.wilayah_id, peran);
    return tokoh ? bukaSesi(q, tokoh) : null;
  });
  if (!token) redirect('/coba');
  await pasangKuki(token);
}

export async function lompat(peran: Peran, tahap: string | null, tujuan?: string) {
  const t = TAHAP.find((x) => x === tahap) ?? null;
  await pindah(sahPeran(peran), t);
  revalidatePath('/', 'layout');
  // Hanya alamat di dalam aplikasi: '//lain' dan '/\\lain' dibaca peramban sebagai situs luar.
  redirect(tujuan && /^\/[a-z]/.test(tujuan) ? tujuan : BERANDA[sahPeran(peran)]);
}

export async function ulangiContoh() {
  const p = await pengguna();
  if (!p?.contoh) redirect('/coba');
  await tutupSesi();
  await sistem((q) => hapusRuang(q, p.wilayah_id));
  await bukaRuang('warga');
  revalidatePath('/', 'layout');
  redirect('/warga');
}

/** Membuka ruang contoh yang sama di perangkat lain lewat tautan. */
export async function ikutRuang(wilayahId: string, peran: string) {
  if (!uuidSah(wilayahId)) redirect('/coba');
  const pilih = sahPeran(peran);
  const token = await sistem(async (q) => {
    const tokoh = await cariTokoh(q, wilayahId, pilih);
    return tokoh ? bukaSesi(q, tokoh) : null;
  });
  if (!token) redirect('/coba?ruang=habis');
  await pasangKuki(token);
  redirect(BERANDA[pilih]);
}

'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { bukaRuang } from '../contoh/buka.ts';
import { AKUN_JURI, SANDI_JURI } from '../contoh/ruang.ts';
import { sistem } from '../db/index.ts';
import type { Peran } from '../kunjungan.ts';
import { acakSandi, cocokSandi } from '../sandi.ts';
import { BERANDA, bukaSesi, pasangKuki, tutupSesi } from '../sesi.ts';
import { bentrok, gagal, type Hasil } from './hasil.ts';
import { kodeGang, nama, namaAkun, noRumah, salahPertama, sandi } from './periksa.ts';

const MAKS_GAGAL = 8;
const PALSU = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

export async function masuk(_: Hasil | null, form: FormData): Promise<Hasil> {
  const akun = String(form.get('nama_akun') ?? '').trim().toLowerCase();
  const kata = String(form.get('sandi') ?? '');
  if (!akun || !kata) return gagal('Isi nama akun dan kata sandi.', akun ? 'sandi' : 'nama_akun');

  const juri = AKUN_JURI[akun];
  if (juri && kata === SANDI_JURI) {
    await bukaRuang(juri);
    redirect(BERANDA[juri]);
  }

  const hasil = await sistem(async (q) => {
    await q`delete from percobaan_masuk where waktu < now() - interval '15 minutes'`;
    const [coba] = await q<{ n: number }>`select count(*)::int as n from percobaan_masuk where nama_akun = ${akun}`;
    if ((coba?.n ?? 0) >= MAKS_GAGAL) return gagal('Terlalu banyak percobaan. Tunggu 15 menit, lalu coba lagi.');
    const [b] = await q<{ id: string; sandi_hash: string; peran: Peran }>`
      select p.id, a.sandi_hash, p.peran::text as peran from akun a join profil p on p.id = a.profil_id where a.nama_akun = ${akun} and p.aktif`;
    // Sandi tetap dihitung walaupun akunnya tidak ada, supaya lama jawabannya tidak membocorkan nama akun.
    const cocok = await cocokSandi(kata, b?.sandi_hash ?? PALSU);
    if (!b || !cocok) {
      await q`insert into percobaan_masuk (nama_akun) values (${akun})`;
      return gagal('Nama akun atau kata sandinya belum cocok.', 'sandi');
    }
    await q`delete from percobaan_masuk where nama_akun = ${akun}`;
    return { ok: true as const, token: await bukaSesi(q, b.id), peran: b.peran };
  });
  if (!hasil.ok) return hasil;
  await pasangKuki(hasil.token);
  redirect(BERANDA[hasil.peran]);
}

export async function keluar() {
  await tutupSesi();
  redirect('/');
}

export interface InfoGang { nama: string; wilayah: string; hari: number | null; jam: string | null; pengepul: string | null }

/** Dipakai halaman daftar untuk menunjukkan gang mana yang akan diikuti. */
export async function cekKode(kode: string): Promise<InfoGang | null> {
  const k = kodeGang.safeParse(kode);
  if (!k.success) return null;
  return sistem(async (q) => (await q<InfoGang>`
    select g.nama, w.nama as wilayah, j.hari, j.jam::text, p.nama as pengepul from gang g join wilayah w on w.id = g.wilayah_id
      left join jadwal j on j.gang_id = g.id left join profil p on p.id = j.pengepul_id where g.kode = ${k.data}`)[0] ?? null);
}

const isianWarga = z.object({ kode: kodeGang, nama, no_rumah: noRumah, nama_akun: namaAkun, sandi });

export async function daftarWarga(_: Hasil | null, form: FormData): Promise<Hasil> {
  const isi = isianWarga.safeParse(Object.fromEntries(form));
  if (!isi.success) return { ok: false, ...salahPertama(isi.error) };
  const d = isi.data;
  const hash = await acakSandi(d.sandi);
  let token: string;
  try {
    const hasil = await sistem(async (q) => {
      const [g] = await q<{ id: string; wilayah_id: string; jumlah_rumah: number }>`select id, wilayah_id, jumlah_rumah from gang where kode = ${d.kode}`;
      if (!g) return gagal('Kode gang tidak ditemukan. Tanyakan lagi ke pengurus RT.', 'kode');
      if (d.no_rumah > g.jumlah_rumah) return gagal(`Nomor rumah di gang ini sampai ${g.jumlah_rumah}.`, 'no_rumah');
      const [lama] = await q<{ id: string; punya: boolean }>`
        select p.id, exists (select 1 from akun a where a.profil_id = p.id) as punya from profil p
        where p.gang_id = ${g.id} and p.no_rumah = ${d.no_rumah} and p.aktif`;
      if (lama?.punya) return gagal(`Rumah nomor ${d.no_rumah} sudah punya akun. Kalau itu rumahmu, minta pengurus RT mengatur ulang sandinya.`, 'no_rumah');
      // Rumah yang pernah dicatat pengepul tanpa akun diteruskan, jadi nota lamanya tetap ada.
      const id = lama?.id ?? (await q<{ id: string }>`insert into profil (wilayah_id, gang_id, peran, nama, no_rumah)
        values (${g.wilayah_id}, ${g.id}, 'warga', ${d.nama}, ${d.no_rumah}) returning id`)[0]!.id;
      if (lama) await q`update profil set nama = ${d.nama} where id = ${id}`;
      await q`insert into akun (profil_id, nama_akun, sandi_hash) values (${id}, ${d.nama_akun}, ${hash})`;
      return { ok: true as const, token: await bukaSesi(q, id) };
    });
    if (!hasil.ok) return hasil;
    token = hasil.token;
  } catch (galat) {
    if (bentrok(galat, 'akun_nama_akun')) return gagal('Nama akun ini sudah dipakai. Coba yang lain.', 'nama_akun');
    if (bentrok(galat, 'satu_akun_per_rumah')) return gagal('Rumah ini baru saja didaftarkan.', 'no_rumah');
    throw galat;
  }
  await pasangKuki(token);
  redirect('/warga');
}

const isianRt = z.object({ wilayah: z.string().trim().min(3, 'Isi nama wilayah, misalnya RT 04 RW 02.').max(60), kota: z.string().trim().min(2, 'Isi nama kota.').max(40), nama, nama_akun: namaAkun, sandi });
const JENIS_AWAL = [['Kardus', 'kardus'], ['Botol plastik', 'botol'], ['Besi', 'besi'], ['Kertas', 'kertas'], ['Aluminium', 'kaleng']] as const;

export async function daftarRt(_: Hasil | null, form: FormData): Promise<Hasil> {
  const isi = isianRt.safeParse(Object.fromEntries(form));
  if (!isi.success) return { ok: false, ...salahPertama(isi.error) };
  const d = isi.data;
  const hash = await acakSandi(d.sandi);
  let token: string;
  try {
    token = await sistem(async (q) => {
      const w = (await q<{ id: string }>`insert into wilayah (nama, kota) values (${d.wilayah}, ${d.kota}) returning id`)[0]!;
      let urutan = 0;
      for (const [n, ikon] of JENIS_AWAL) await q`insert into jenis_barang (wilayah_id, nama, ikon, urutan) values (${w.id}, ${n}, ${ikon}, ${++urutan})`;
      const p = (await q<{ id: string }>`insert into profil (wilayah_id, peran, nama) values (${w.id}, 'pengelola', ${d.nama}) returning id`)[0]!;
      await q`insert into akun (profil_id, nama_akun, sandi_hash) values (${p.id}, ${d.nama_akun}, ${hash})`;
      return bukaSesi(q, p.id);
    });
  } catch (galat) {
    if (bentrok(galat, 'akun_nama_akun')) return gagal('Nama akun ini sudah dipakai. Coba yang lain.', 'nama_akun');
    throw galat;
  }
  await pasangKuki(token);
  redirect('/rt');
}

const isianKerjaSama = z.object({
  segmen: z.enum(['kawasan', 'pemda', 'offtaker']),
  nama,
  instansi: z.string().trim().min(2, 'Isi nama kawasan atau instansinya.').max(80, 'Nama instansi paling panjang 80 huruf.'),
  kontak: z.string().trim().min(6, 'Isi nomor WA atau email yang bisa dihubungi.').max(80, 'Kontaknya terlalu panjang.'),
  kebutuhan: z.string().trim().max(400, 'Cerita singkatnya paling panjang 400 huruf.').default(''),
});
const MAKS_PERMINTAAN = 40;

export async function ajukanKerjaSama(_: Hasil | null, form: FormData): Promise<Hasil> {
  const isi = isianKerjaSama.safeParse(Object.fromEntries(form));
  if (!isi.success) return { ok: false, ...salahPertama(isi.error) };
  const d = isi.data;
  return sistem(async (q) => {
    const [b] = await q<{ n: number }>`select count(*)::int as n from permintaan_kerja_sama where dibuat > now() - interval '1 hour'`;
    if ((b?.n ?? 0) >= MAKS_PERMINTAAN) return gagal('Permintaan sedang penuh. Coba lagi satu jam lagi.');
    await q`insert into permintaan_kerja_sama (segmen, nama, instansi, kontak, kebutuhan) values (${d.segmen}, ${d.nama}, ${d.instansi}, ${d.kontak}, ${d.kebutuhan})`;
    return { ok: true as const };
  });
}

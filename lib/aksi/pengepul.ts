'use server';
import { z } from 'zod';
import { subtotal } from '../angka.ts';
import { nomorNota } from '../contoh/benih.ts';
import { hargaPengepul } from '../data/umum.ts';
import { sistem } from '../db/index.ts';
import { jarakMeter, sebutJarak } from '../jarak.ts';
import { pengguna } from '../sesi.ts';
import { beres, gagal, kerjakan, Tolak, type Hasil } from './hasil.ts';
import { alasan, nama, noRumah, rupiahPerKg, salahPertama, titik, uuid } from './periksa.ts';

/**
 * Jam tiba selalu jam server. Kalau pengelola sudah menyimpan titik gang dan petugas mengizinkan lokasi,
 * jaraknya ikut dicatat. Koordinat petugas sendiri tidak disimpan.
 */
export async function tiba(kunjunganId: string, lokasi?: { lat: number; lng: number }): Promise<Hasil> {
  if (!uuid.safeParse(kunjunganId).success) return gagal('Jadwal ini tidak ditemukan.');
  const t = titik.safeParse(lokasi);
  return kerjakan('pengepul', async (q, p) => {
    const [g] = t.success
      ? await q<{ lat: number | null; lng: number | null }>`select g.lat, g.lng from kunjungan k join gang g on g.id = k.gang_id where k.id = ${kunjunganId}`
      : [];
    const jarak = t.success && g?.lat != null && g.lng != null ? jarakMeter(t.data, { lat: g.lat, lng: g.lng }) : null;
    const ada = await q`update kunjungan set tiba_pada = ${p.sekarang}, tiba_jarak_m = ${jarak}, berhalangan_pada = null, alasan = ''
      where id = ${kunjunganId} and tanggal = ${p.hariIni}::date and tiba_pada is null returning id`;
    if (!ada.length) return gagal('Tombol tiba hanya bisa dipakai pada hari jemputnya.');
    return beres(jarak === null ? 'Kedatangan tercatat' : `Kedatangan tercatat, ${sebutJarak(jarak)} dari titik gang`);
  });
}

export async function selesaiGang(kunjunganId: string): Promise<Hasil> {
  if (!uuid.safeParse(kunjunganId).success) return gagal('Jadwal ini tidak ditemukan.');
  return kerjakan('pengepul', async (q, p) => {
    const ada = await q`update kunjungan set selesai_pada = ${p.sekarang} where id = ${kunjunganId} and tiba_pada is not null and selesai_pada is null returning id`;
    return ada.length ? beres('Gang selesai') : gagal('Gang ini belum dimulai atau sudah selesai.');
  });
}

const isianKunjungan = z.array(uuid).min(1).max(20);

/** Petugas memastikan berangkat. Warga dan pengelola langsung melihatnya. */
export async function pastikanDatang(kunjungan: string[]): Promise<Hasil> {
  const d = isianKunjungan.safeParse(kunjungan);
  if (!d.success) return gagal('Jadwal ini tidak ditemukan.');
  return kerjakan('pengepul', async (q, p) => {
    const ada = await q`update kunjungan set konfirmasi_pada = ${p.sekarang}, berhalangan_pada = null, alasan = ''
      where id = any(${`{${d.data.join(',')}}`}::uuid[]) and tiba_pada is null and tanggal >= ${p.hariIni}::date returning id`;
    return ada.length ? beres('Tercatat, warga tahu kamu datang') : gagal('Kunjungan ini sudah berjalan.');
  });
}

/** Memberi tahu pengelola lebih awal supaya pengganti sempat ditunjuk. */
export async function berhalangan(kunjungan: string[], sebab: string): Promise<Hasil> {
  const d = z.object({ kunjungan: isianKunjungan, sebab: alasan }).safeParse({ kunjungan, sebab });
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('pengepul', async (q, p) => {
    const ada = await q`update kunjungan set berhalangan_pada = ${p.sekarang}, konfirmasi_pada = null, alasan = ${d.data.sebab}
      where id = any(${`{${d.data.kunjungan.join(',')}}`}::uuid[]) and tiba_pada is null and tanggal >= ${p.hariIni}::date returning id`;
    return ada.length ? beres('Pengelola sudah diberi tahu') : gagal('Kunjungan ini sudah berjalan.');
  });
}

/** Rumah yang sudah menandai tetapi tidak jadi dijemput. Warganya dan pengelola melihat alasannya. */
export async function lewatiRumah(kunjunganId: string, wargaId: string, sebab: string): Promise<Hasil> {
  const d = z.object({ k: uuid, w: uuid, sebab: alasan }).safeParse({ k: kunjunganId, w: wargaId, sebab });
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('pengepul', async (q, p) => {
    await q`insert into lewat (kunjungan_id, warga_id, alasan, dibuat) values (${d.data.k}, ${d.data.w}, ${d.data.sebab}, ${p.sekarang})
      on conflict (kunjungan_id, warga_id) do update set alasan = excluded.alasan, dibuat = excluded.dibuat`;
    return beres('Rumah dilewati, alasannya tercatat');
  });
}

export async function batalLewati(kunjunganId: string, wargaId: string): Promise<Hasil> {
  if (!uuid.safeParse(kunjunganId).success || !uuid.safeParse(wargaId).success) return gagal('Rumah ini tidak ditemukan.');
  return kerjakan('pengepul', async (q) => {
    const ada = await q`delete from lewat where kunjungan_id = ${kunjunganId} and warga_id = ${wargaId} returning id`;
    return ada.length ? beres('Rumah kembali ke antrean') : gagal('Gang ini sudah ditutup.');
  });
}

const isianNota = z.object({
  kunjungan: uuid,
  warga: uuid,
  item: z.array(z.object({ jenis: uuid, berat: z.number().positive('Berat harus lebih dari nol.').max(500, 'Berat paling besar 500 kg.') }))
    .min(1, 'Isi berat minimal satu jenis barang.').max(20),
});

/**
 * Menyimpan nota. Peramban hanya mengirim berat. Harga diambil lagi dari basis data dan total dihitung di sini,
 * lalu dicocokkan sekali lagi oleh penjaga di basis data.
 */
export async function simpanNota(isi: z.input<typeof isianNota>): Promise<Hasil<{ id: string; total: number }>> {
  const d = isianNota.safeParse(isi);
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  const { kunjungan, warga, item } = d.data;
  if (new Set(item.map((i) => i.jenis)).size !== item.length) return gagal('Ada jenis barang yang tertulis dua kali.');
  return kerjakan('pengepul', async (q, p) => {
    const [k] = await q<{ tanggal: string; gang: string; tetap: string; no_rumah: number; tiba: boolean; selesai: boolean }>`
      select k.tanggal::text, g.nama as gang, k.pengepul_tetap_id as tetap, w.no_rumah, k.tiba_pada is not null as tiba, k.selesai_pada is not null as selesai
      from kunjungan k join gang g on g.id = k.gang_id join profil w on w.gang_id = g.id and w.id = ${warga}
      where k.id = ${kunjungan} and k.pengepul_id = ${p.id} for update of k`;
    if (!k) throw new Tolak('Rumah ini tidak ada di rutemu.');
    if (!k.tiba) throw new Tolak('Tekan tiba dulu sebelum menimbang.');
    if (k.selesai) throw new Tolak('Gang ini sudah ditutup, jadi notanya tidak bisa diubah.');

    const harga = new Map((await hargaPengepul(q, k.tetap, p.sekarang)).map((h) => [h.id, h.per_kg]));
    const rinci = item.map((i) => {
      const perKg = harga.get(i.jenis);
      if (perKg == null) throw new Tolak('Ada jenis barang yang belum punya harga.');
      const berat = Math.round(i.berat * 100) / 100;
      return { jenis_id: i.jenis, berat_kg: berat, harga_per_kg: perKg, jumlah: subtotal(berat, perKg) };
    });
    const total = rinci.reduce((a, r) => a + r.jumlah, 0);

    const [s] = await q<{ id: string }>`insert into setoran (kunjungan_id, warga_id, pengepul_id, nomor, total, dibayar_pada)
      values (${kunjungan}, ${warga}, ${p.id}, ${nomorNota(k.tanggal, k.gang, k.no_rumah)}, ${total}, ${p.sekarang})
      on conflict (kunjungan_id, warga_id) do update set total = excluded.total, dibayar_pada = excluded.dibayar_pada returning id`;
    await q`delete from setoran_item where setoran_id = ${s!.id}`;
    await q`insert into setoran_item (setoran_id, jenis_id, berat_kg, harga_per_kg)
      select ${s!.id}::uuid, jenis_id, berat_kg, harga_per_kg from jsonb_to_recordset(${JSON.stringify(rinci)}::text::jsonb) x(jenis_id uuid, berat_kg numeric, harga_per_kg integer)`;
    return beres('Nota tersimpan', { id: s!.id, total });
  });
}

/** Untuk rumah yang belum punya akun, misalnya warga lansia. Akunnya bisa menyusul dan notanya ikut. */
export async function catatRumah(_: Hasil<{ id: string }> | null, form: FormData): Promise<Hasil<{ id: string }>> {
  const d = z.object({ kunjungan: uuid, nama, no_rumah: noRumah }).safeParse(Object.fromEntries(form));
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  const p = await pengguna();
  if (p?.peran !== 'pengepul') return gagal('Sesi kamu sudah berakhir. Masuk lagi, ya.');
  const hasil = await sistem(async (q) => {
    const [g] = await q<{ id: string; jumlah_rumah: number }>`select g.id, g.jumlah_rumah from kunjungan k join gang g on g.id = k.gang_id
      where k.id = ${d.data.kunjungan} and k.pengepul_id = ${p.id} and k.tiba_pada is not null and k.selesai_pada is null`;
    if (!g) return gagal('Tekan tiba dulu sebelum mencatat rumah.');
    if (d.data.no_rumah > g.jumlah_rumah) return gagal(`Nomor rumah di gang ini sampai ${g.jumlah_rumah}.`, 'no_rumah');
    const [lama] = await q`select 1 from profil where gang_id = ${g.id} and no_rumah = ${d.data.no_rumah} and aktif`;
    if (lama) return gagal('Nomor rumah ini sudah ada di daftar.', 'no_rumah');
    const [b] = await q<{ id: string }>`insert into profil (wilayah_id, gang_id, peran, nama, no_rumah)
      values (${p.wilayah_id}, ${g.id}, 'warga', ${d.data.nama}, ${d.data.no_rumah}) returning id`;
    return beres('Rumah ditambahkan', { id: b!.id });
  });
  return hasil;
}

export async function simpanHargaSaya(jenisId: string, perKg: number): Promise<Hasil> {
  const d = z.object({ jenis: uuid, per_kg: rupiahPerKg }).safeParse({ jenis: jenisId, per_kg: perKg });
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('pengepul', async (q, p) => {
    await q`insert into harga (jenis_id, pengepul_id, per_kg, berlaku_mulai) values (${d.data.jenis}, ${p.id}, ${d.data.per_kg}, ${p.sekarang})`;
    return beres('Harga diperbarui');
  });
}

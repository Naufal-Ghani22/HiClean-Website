'use server';
import { z } from 'zod';
import { subtotal } from '../angka.ts';
import { nomorNota } from '../contoh/benih.ts';
import { hargaPengepul } from '../data/umum.ts';
import { sistem } from '../db/index.ts';
import { pengguna } from '../sesi.ts';
import { beres, gagal, kerjakan, Tolak, type Hasil } from './hasil.ts';
import { nama, noRumah, rupiahPerKg, salahPertama, uuid } from './periksa.ts';

export async function tiba(kunjunganId: string, lokasi?: { lat?: number; lng?: number }): Promise<Hasil> {
  if (!uuid.safeParse(kunjunganId).success) return gagal('Jadwal ini tidak ditemukan.');
  const adaLokasi = typeof lokasi?.lat === 'number' && typeof lokasi?.lng === 'number';
  return kerjakan('pengepul', async (q, p) => {
    const ada = await q`update kunjungan set tiba_pada = ${p.sekarang}, berhalangan_pada = null
      where id = ${kunjunganId} and tanggal = ${p.hariIni}::date and tiba_pada is null returning id`;
    if (!ada.length) return gagal('Tombol tiba hanya bisa dipakai pada hari jemputnya.');
    return beres(adaLokasi ? 'Kedatangan tercatat (lokasi terverifikasi)' : 'Kedatangan tercatat');
  });
}

export async function selesaiGang(kunjunganId: string): Promise<Hasil> {
  if (!uuid.safeParse(kunjunganId).success) return gagal('Jadwal ini tidak ditemukan.');
  return kerjakan('pengepul', async (q, p) => {
    const ada = await q`update kunjungan set selesai_pada = ${p.sekarang} where id = ${kunjunganId} and tiba_pada is not null and selesai_pada is null returning id`;
    return ada.length ? beres('Gang selesai') : gagal('Gang ini belum dimulai atau sudah selesai.');
  });
}

/** Memberi tahu pengelola lebih awal supaya pengganti sempat ditunjuk. */
export async function berhalangan(kunjunganId: string, ya: boolean): Promise<Hasil> {
  if (!uuid.safeParse(kunjunganId).success) return gagal('Jadwal ini tidak ditemukan.');
  return kerjakan('pengepul', async (q, p) => {
    const ada = await q`update kunjungan set berhalangan_pada = ${ya ? p.sekarang : null}
      where id = ${kunjunganId} and tiba_pada is null and tanggal >= ${p.hariIni}::date returning id`;
    if (!ada.length) return gagal('Kunjungan ini sudah berjalan.');
    return beres(ya ? 'Pengelola RT sudah diberi tahu' : 'Kamu kembali bertugas');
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

'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { rupiah } from '../angka.ts';
import { sistem, type Kueri } from '../db/index.ts';
import { acakSandi, kodeAcak } from '../sandi.ts';
import { pengguna, type Pengguna } from '../sesi.ts';
import { siapkanKunjungan } from '../siapkan.ts';
import { berikutnya, tambahHari, waktuWib } from '../waktu.ts';
import { bentrok, beres, gagal, kerjakan, type Hasil } from './hasil.ts';
import { hari, jam, nama, namaAkun, rupiahPerKg, salahPertama, sandi, titik, uuid } from './periksa.ts';

/** Kode gang mudah dieja: potongan nama gang ditambah empat huruf acak. */
const buatKode = (namaGang: string) =>
  (namaGang.replace(/^(gang|gg\.?)\s+/i, '').normalize('NFD').replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 7) || 'GANG') + kodeAcak(4);

async function pastikanPengelola(): Promise<Pengguna | null> {
  const p = await pengguna();
  return p?.peran === 'pengelola' ? p : null;
}
const HABIS = 'Sesi kamu sudah berakhir. Masuk lagi, ya.';

const isianGang = z.object({
  nama: z.string().trim().min(2, 'Isi nama gang.').max(40, 'Nama gang terlalu panjang.'),
  jumlah_rumah: z.coerce.number('Isi jumlah rumah dengan angka.').int().min(2, 'Minimal 2 rumah.').max(60, 'Paling banyak 60 rumah per gang.'),
});
const isianJadwal = z.object({ gang: uuid, hari, jam, pengepul: uuid });

export async function tambahGang(_: Hasil<{ id: string }> | null, form: FormData): Promise<Hasil<{ id: string }>> {
  const d = isianGang.safeParse(Object.fromEntries(form));
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  const namaGang = /^(gang|gg)/i.test(d.data.nama) ? d.data.nama : `Gang ${d.data.nama}`;
  return kerjakan('pengelola', async (q, p) => {
    const [b] = await q<{ id: string }>`insert into gang (wilayah_id, nama, kode, jumlah_rumah, urutan)
      select ${p.wilayah_id}::uuid, ${namaGang}, ${buatKode(namaGang)}, ${d.data.jumlah_rumah}, coalesce(max(urutan), 0) + 1 from gang returning id`;
    return beres(`${namaGang} ditambahkan`, { id: b!.id });
  }, ['gang_wilayah', 'Nama gang ini sudah ada.']);
}

/** Mengubah jadwal tetap. Kunjungan yang belum terjadi ikut pindah, yang sudah lewat tidak tersentuh. */
export async function simpanJadwal(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = isianJadwal.safeParse(Object.fromEntries(form));
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  const p = await pastikanPengelola();
  if (!p) return gagal(HABIS);
  const hasil = await sistem(async (q) => {
    const [g] = await q`select 1 from gang where id = ${d.data.gang} and wilayah_id = ${p.wilayah_id}`;
    const [b] = await q`select 1 from profil where id = ${d.data.pengepul} and wilayah_id = ${p.wilayah_id} and peran = 'pengepul' and aktif`;
    if (!g || !b) return gagal('Gang atau pengepul tidak ditemukan.');
    await q`insert into jadwal (gang_id, pengepul_id, hari, jam, mulai) values (${d.data.gang}, ${d.data.pengepul}, ${d.data.hari}, ${d.data.jam}::time, ${p.hariIni}::date)
      on conflict (gang_id) do update set pengepul_id = excluded.pengepul_id, hari = excluded.hari, jam = excluded.jam, mulai = excluded.mulai`;
    await pindahkanKunjungan(q, p, d.data);
    await siapkanKunjungan(q, p.wilayah_id, p.hariIni, true);
    return beres('Jadwal tersimpan');
  });
  revalidatePath('/', 'layout');
  return hasil;
}

async function pindahkanKunjungan(q: Kueri, p: Pengguna, j: z.infer<typeof isianJadwal>) {
  const lama = await q<{ id: string; tanggal: string }>`select id, tanggal::text from kunjungan
    where gang_id = ${j.gang} and tanggal >= ${p.hariIni}::date and tiba_pada is null order by tanggal`;
  // Kalau jam hari ini sudah lewat, mulai dari minggu depan.
  const awal = waktuWib(p.hariIni, j.jam) > p.sekarang ? p.hariIni : tambahHari(p.hariIni, 1);
  const tujuan = berikutnya(awal, j.hari);
  const [baru] = await q<{ id: string }>`insert into kunjungan (gang_id, tanggal, jam, pengepul_tetap_id, pengepul_id)
    values (${j.gang}, ${tujuan}::date, ${j.jam}::time, ${j.pengepul}, ${j.pengepul}) on conflict (gang_id, tanggal) do nothing returning id`;
  const simpan = baru?.id ?? lama.find((k) => k.tanggal === tujuan)?.id;
  if (!simpan) return;
  for (const k of lama) {
    if (k.id === simpan) continue;
    await q`update tanda_ada t set kunjungan_id = ${simpan} where kunjungan_id = ${k.id}
      and not exists (select 1 from tanda_ada x where x.kunjungan_id = ${simpan} and x.warga_id = t.warga_id)`;
    await q`delete from kunjungan where id = ${k.id}`;
  }
  if (!baru) {
    await q`update kunjungan set jam = ${j.jam}::time, pengepul_tetap_id = ${j.pengepul}, pengepul_id = ${j.pengepul}, berhalangan_pada = null where id = ${simpan}`;
  }
}

/** Pengganti berlaku untuk satu kunjungan. Jadwal tetapnya tidak berubah. */
export async function tunjukPengganti(kunjunganId: string, pengepulId: string): Promise<Hasil> {
  const d = z.object({ k: uuid, b: uuid }).safeParse({ k: kunjunganId, b: pengepulId });
  if (!d.success) return gagal('Pilih dulu penggantinya.');
  return kerjakan('pengelola', async (q, p) => {
    const [b] = await q<{ nama: string }>`select nama from profil where id = ${d.data.b} and peran = 'pengepul' and aktif`;
    if (!b) return gagal('Pengepul tidak ditemukan.');
    const ada = await q`update kunjungan set pengepul_id = ${d.data.b}, berhalangan_pada = null, konfirmasi_pada = null, alasan = ''
      where id = ${d.data.k} and tiba_pada is null and tanggal >= ${p.hariIni}::date returning id`;
    return ada.length ? beres(`${b.nama} bertugas, warga sudah bisa melihatnya`) : gagal('Kunjungan ini sudah berjalan.');
  });
}

export async function tambahPengepul(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = z.object({ nama, nama_akun: namaAkun, sandi }).safeParse(Object.fromEntries(form));
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  const p = await pastikanPengelola();
  if (!p) return gagal(HABIS);
  const hash = await acakSandi(d.data.sandi);
  try {
    await sistem(async (q) => {
      const [b] = await q<{ id: string }>`insert into profil (wilayah_id, peran, nama) values (${p.wilayah_id}, 'pengepul', ${d.data.nama}) returning id`;
      await q`insert into akun (profil_id, nama_akun, sandi_hash) values (${b!.id}, ${d.data.nama_akun}, ${hash})`;
    });
  } catch (galat) {
    if (bentrok(galat, 'akun_nama_akun')) return gagal('Nama akun ini sudah dipakai. Coba yang lain.', 'nama_akun');
    throw galat;
  }
  revalidatePath('/', 'layout');
  return beres(`${d.data.nama} ditambahkan`);
}

export async function simpanHarga(pengepulId: string, jenisId: string, perKg: number): Promise<Hasil> {
  const d = z.object({ b: uuid, j: uuid, per_kg: rupiahPerKg }).safeParse({ b: pengepulId, j: jenisId, per_kg: perKg });
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('pengelola', async (q, p) => {
    await q`insert into harga (jenis_id, pengepul_id, per_kg, berlaku_mulai) values (${d.data.j}, ${d.data.b}, ${d.data.per_kg}, ${p.sekarang})`;
    return beres('Harga diperbarui');
  });
}

export async function tambahJenis(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = z.object({ nama: z.string().trim().min(2, 'Isi nama barang.').max(30, 'Nama barang terlalu panjang.') }).safeParse(Object.fromEntries(form));
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('pengelola', async (q, p) => {
    await q`insert into jenis_barang (wilayah_id, nama, urutan) select ${p.wilayah_id}::uuid, ${d.data.nama}, coalesce(max(urutan), 0) + 1 from jenis_barang`;
    return beres(`${d.data.nama} ditambahkan, isi harganya`);
  }, ['jenis_barang_wilayah', 'Barang ini sudah ada di daftar.']);
}

/** Mengeluarkan warga yang pindah. Nota lamanya tetap tersimpan. */
export async function keluarkanWarga(wargaId: string): Promise<Hasil> {
  if (!uuid.safeParse(wargaId).success) return gagal('Warga tidak ditemukan.');
  return kerjakan('pengelola', async (q) => {
    const [b] = await q<{ nama: string }>`update profil set aktif = false where id = ${wargaId} and peran = 'warga' returning nama`;
    return b ? beres(`${b.nama} dikeluarkan dari gang`) : gagal('Warga tidak ditemukan.');
  });
}

/** Sandi sementara ditampilkan sekali ke pengelola untuk disampaikan langsung. Semua sesi lamanya ditutup. */
export async function aturUlangSandi(profilId: string): Promise<Hasil<{ akun: string; sandi: string }>> {
  if (!uuid.safeParse(profilId).success) return gagal('Akun tidak ditemukan.');
  const p = await pastikanPengelola();
  if (!p) return gagal(HABIS);
  const baru = `${kodeAcak(4)}-${kodeAcak(4)}`.toLowerCase();
  const hash = await acakSandi(baru);
  return sistem(async (q) => {
    const [b] = await q<{ nama_akun: string }>`update akun a set sandi_hash = ${hash} from profil w
      where a.profil_id = w.id and w.id = ${profilId} and w.wilayah_id = ${p.wilayah_id} and w.peran <> 'pengelola' returning a.nama_akun`;
    if (!b) return gagal('Rumah ini belum punya akun, jadi belum ada sandinya.');
    await q`delete from sesi where profil_id = ${profilId}`;
    return beres('Sandi sementara dibuat', { akun: b.nama_akun, sandi: baru });
  });
}

export async function selesaikanLaporan(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = z.object({ id: uuid, tanggapan: z.string().trim().min(3, 'Tulis singkat apa hasilnya.').max(300, 'Paling panjang 300 huruf.') }).safeParse(Object.fromEntries(form));
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('pengelola', async (q, p) => {
    await q`update laporan set tanggapan = ${d.data.tanggapan}, selesai_pada = ${p.sekarang} where id = ${d.data.id} and selesai_pada is null`;
    return beres('Laporan selesai, warga bisa membaca jawabannya');
  });
}

/** Titik gang diambil dari lokasi HP pengelola saat berdiri di mulut gang. Mengirim null menghapusnya. */
export async function simpanTitik(gangId: string, lokasi: { lat: number; lng: number } | null): Promise<Hasil> {
  const t = titik.nullable().safeParse(lokasi);
  if (!uuid.safeParse(gangId).success || !t.success) return gagal('Lokasinya belum terbaca.');
  return kerjakan('pengelola', async (q) => {
    const ada = await q`update gang set lat = ${t.data?.lat ?? null}, lng = ${t.data?.lng ?? null} where id = ${gangId} returning id`;
    return ada.length ? beres(t.data ? 'Titik gang tersimpan' : 'Titik gang dihapus') : gagal('Gang tidak ditemukan.');
  });
}

export async function terimaSedekah(id: string): Promise<Hasil> {
  if (!uuid.safeParse(id).success) return gagal('Catatan kas tidak ditemukan.');
  return kerjakan('pengelola', async (q, p) => {
    const [b] = await q<{ jumlah: number }>`update kas_gang set diterima_pada = ${p.sekarang} where id = ${id} and jumlah > 0 and diterima_pada is null returning jumlah`;
    return b ? beres(`${rupiah(b.jumlah)} masuk kas gang`) : gagal('Uang ini sudah tercatat masuk.');
  });
}

export async function pakaiKas(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = z.object({
    gang: uuid,
    jumlah: z.coerce.number('Isi jumlah dengan angka.').int('Isi jumlah tanpa koma.').min(500, 'Jumlah mulai dari Rp500.').max(100_000_000, 'Jumlah terlalu besar.'),
    keperluan: z.string().trim().min(3, 'Tulis keperluannya.').max(80, 'Keperluan paling panjang 80 huruf.'),
  }).safeParse(Object.fromEntries(form));
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('pengelola', async (q, p) => {
    await q`insert into kas_gang (gang_id, jumlah, keperluan, dibuat, diterima_pada) values (${d.data.gang}, ${-d.data.jumlah}, ${d.data.keperluan}, ${p.sekarang}, ${p.sekarang})`;
    return beres('Pengeluaran tercatat, warga gang bisa melihatnya');
  });
}

export async function umumkan(_: Hasil | null, form: FormData): Promise<Hasil> {
  const d = z.object({
    gang: z.union([z.literal(''), uuid]),
    isi: z.string().trim().min(5, 'Tulis isi pengumumannya.').max(200, 'Pengumuman paling panjang 200 huruf.'),
    hari: z.coerce.number().int().min(1).max(30),
  }).safeParse(Object.fromEntries(form));
  if (!d.success) return { ok: false, ...salahPertama(d.error) };
  return kerjakan('pengelola', async (q, p) => {
    await q`insert into pengumuman (wilayah_id, gang_id, isi, dibuat, sampai)
      values (${p.wilayah_id}, ${d.data.gang || null}, ${d.data.isi}, ${p.sekarang}, ${tambahHari(p.hariIni, d.data.hari)}::date)`;
    return beres('Pengumuman tampil di beranda warga');
  });
}

export async function hapusPengumuman(id: string): Promise<Hasil> {
  if (!uuid.safeParse(id).success) return gagal('Pengumuman tidak ditemukan.');
  return kerjakan('pengelola', async (q) => {
    const ada = await q`delete from pengumuman where id = ${id} returning id`;
    return ada.length ? beres('Pengumuman dihapus') : gagal('Pengumuman tidak ditemukan.');
  });
}

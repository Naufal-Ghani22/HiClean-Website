import { randomUUID } from 'node:crypto';
import type { Kueri } from '../db/index.ts';
import type { Peran } from '../kunjungan.ts';
import { subtotal } from '../angka.ts';
import { kodeAcak } from '../sandi.ts';
import { berikutnya, tambahHari, tanggalWib, waktuWib } from '../waktu.ts';

/** Ruang contoh: satu RT rekaan dengan riwayat delapan minggu. Semua nama dan angkanya karangan. */

const JENIS = [
  ['Kardus', 'kardus', 1500, 1400],
  ['Botol plastik', 'botol', 2000, 2100],
  ['Besi', 'besi', 4000, 3900],
  ['Kertas', 'kertas', 1200, 1200],
  ['Aluminium', 'kaleng', 12000, 11500],
] as const;

const GANG = [
  { nama: 'Gang Melati', singkat: 'MELATI', rumah: 14, hari: 3, jam: '07:00', pengepul: 'slamet',
    warga: { 1: 'Bu Ratna', 3: 'Pak Hadi', 4: 'Bu Yuni', 7: 'Mbak Sari', 9: 'Bu Endang', 10: 'Mas Bagus', 12: 'Pak Joko', 14: 'Bu Tutik' } },
  { nama: 'Gang Kenanga', singkat: 'KENANGA', rumah: 12, hari: 3, jam: '08:00', pengepul: 'slamet',
    warga: { 2: 'Bu Wati', 3: 'Pak Agus', 5: 'Mbak Dinda', 6: 'Pak Untung', 8: 'Bu Lilik', 11: 'Mas Fajar' } },
  { nama: 'Gang Dahlia', singkat: 'DAHLIA', rumah: 10, hari: 3, jam: '09:00', pengepul: 'slamet',
    warga: { 1: 'Pak Karno', 4: 'Bu Nanik', 6: 'Mbak Rara', 9: 'Pak Dedi' } },
  { nama: 'Gang Mawar', singkat: 'MAWAR', rumah: 16, hari: 6, jam: '07:00', pengepul: 'rudi',
    warga: { 2: 'Bu Sumi', 5: 'Pak Bambang', 7: 'Mbak Intan', 8: 'Bu Rini', 13: 'Pak Toni', 16: 'Bu Ani' } },
  { nama: 'Gang Anggrek', singkat: 'ANGGREK', rumah: 12, hari: 6, jam: '08:00', pengepul: 'rudi',
    warga: { 1: 'Pak Eko', 4: 'Bu Santi', 9: 'Mas Yoga', 10: 'Bu Marni' } },
] as const;

/** Berat rute Rabu dalam kg, dari delapan minggu lalu sampai minggu lalu. Nol = tidak datang. */
const BERAT_RABU = [24, 28, 31, 0, 30, 38, 41, 39];
const BERAT_SABTU = [17, 21, 19, 24, 22, 27, 25, 29];

/** Yang sudah menandai untuk kunjungan berikutnya. Mbak Sari sengaja belum. */
const TANDA_DEPAN: Record<string, Record<number, number>> = {
  'Gang Melati': { 1: 2, 12: 2 },
  'Gang Kenanga': { 2: 3, 3: 1, 5: 2, 8: 2, 11: 1 },
  'Gang Mawar': { 2: 2, 5: 1, 8: 3, 16: 1 },
  'Gang Anggrek': { 4: 1, 9: 2 },
};

/** Permintaan khusus yang ikut tanda di atas, supaya petugas punya kasus nyata untuk dicoba. */
const PERMINTAAN: Record<string, { bantu?: boolean; titip?: number; catatan?: string }> = {
  'Pak Joko': { bantu: true, catatan: 'Ada rak besi bekas, agak berat' },
  'Pak Agus': { titip: 5 },
  'Bu Lilik': { bantu: true },
};
const PATOKAN: Record<string, string> = { 'Mbak Sari': 'Pagar hijau, sebelah pos ronda', 'Pak Joko': 'Rumah cat krem, ada pohon mangga', 'Bu Wati': 'Depan warung kelontong' };

/** Pembangkit acak berbenih tetap, supaya isi ruang contoh selalu sama. */
function acakan(benih: number) {
  let s = benih;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export interface HasilBenih {
  wilayahId: string;
  orang: Record<Peran, string>;
}

/** Waktu mulai ruang contoh: sehari sebelum hari Rabu terdekat, pukul 16.00. */
export function waktuMulai(asli: Date) {
  const rabu = berikutnya(tambahHari(tanggalWib(asli), 1), 3);
  return { rabu, mulai: waktuWib(tambahHari(rabu, -1), '16:00') };
}

export async function tanamContoh(q: Kueri, asli = new Date()): Promise<HasilBenih> {
  const { rabu, mulai } = waktuMulai(asli);
  const sabtu = tambahHari(rabu, 3);
  const acak = acakan(904);
  const acakKas = acakan(77);
  const wilayahId = randomUUID();

  await q`insert into wilayah (id, nama, kota, contoh, waktu_contoh, waktu_disetel, tanggal_contoh)
    values (${wilayahId}, 'RT 04 Kampung Contoh', 'Sidoarjo', true, ${mulai}, ${asli}, ${rabu}::date)`;

  const profil: object[] = [];
  const orang = (peran: Peran, nama: string, gangId: string | null = null, no: number | null = null) => {
    const id = randomUUID();
    profil.push({ id, wilayah_id: wilayahId, gang_id: gangId, peran, nama, no_rumah: no, patokan: PATOKAN[nama] ?? '' });
    return id;
  };
  const petugas = { slamet: orang('pengepul', 'Pak Slamet'), rudi: orang('pengepul', 'Pak Rudi') };
  orang('pengepul', 'Pak Yanto');
  const pengelola = orang('pengelola', 'Bu Ningsih');

  const gang = GANG.map((g, i) => {
    const id = randomUUID();
    const warga = Object.entries(g.warga).map(([no, nama]) => ({ no: Number(no), nama, id: orang('warga', nama, id, Number(no)) }));
    return { ...g, id, urutan: i + 1, kode: `${g.singkat}${kodeAcak(4)}`, petugas: petugas[g.pengepul], warga };
  });
  const sari = gang[0]!.warga.find((w) => w.no === 7)!.id;

  const jenis = JENIS.map(([nama, ikon, slamet, rudi], i) => ({ id: randomUUID(), nama, ikon, urutan: i + 1, slamet, rudi }));
  const awal = waktuWib(tambahHari(rabu, -70), '08:00');
  const harga = jenis.flatMap((j) => [
    { jenis_id: j.id, pengepul_id: petugas.slamet, per_kg: j.slamet },
    { jenis_id: j.id, pengepul_id: petugas.rudi, per_kg: j.rudi },
  ]);

  const kunjungan: object[] = [];
  const tanda: object[] = [];
  const setoran: object[] = [];
  const item: object[] = [];
  const laporan: object[] = [];
  const kas: { gang_id: string; setoran_id: string | null; jumlah: number; keperluan: string; dibuat: Date; diterima_pada: Date | null }[] = [];
  const lewat: object[] = [];

  /** Membagi berat rute ke beberapa rumah, lalu ke beberapa jenis barang. */
  function isiRute(rute: typeof gang, tanggal: string, berat: number, petugasHariItu: string, minggu: number) {
    const ikut = rute.flatMap((g) => g.warga
      .filter((w) => (w.id === sari ? minggu !== 2 : acak() < 0.55))
      .map((w) => ({ g, w })));
    const bobot = ikut.map(() => 0.6 + acak());
    const jumlah = bobot.reduce((a, b) => a + b, 0);
    ikut.forEach(({ g, w }, i) => {
      const jatah = Math.max(1, Math.round((berat * bobot[i]! / jumlah) * 2) / 2);
      const setoranId = randomUUID();
      const pakai = jenis.filter((j) => j.ikon === 'kardus' || acak() < (j.ikon === 'kaleng' ? 0.18 : 0.45));
      let sisa = jatah;
      const rinci = pakai.map((j, n) => {
        const kg = n === pakai.length - 1 ? sisa : j.ikon === 'kaleng' ? 0.25 : Math.round(sisa * (0.35 + acak() * 0.25) * 4) / 4;
        sisa = Math.round((sisa - kg) * 100) / 100;
        return { j, kg };
      }).filter((r) => r.kg > 0);
      const tarif = g.pengepul;
      let total = 0;
      for (const { j, kg } of rinci) {
        total += subtotal(kg, j[tarif]);
        item.push({ setoran_id: setoranId, jenis_id: j.id, berat_kg: kg, harga_per_kg: j[tarif] });
      }
      const dibayar = new Date(waktuWib(tanggal, g.jam).getTime() + (4 + w.no * 2.5) * 60_000);
      setoran.push({
        id: setoranId, kunjungan_id: idKunjungan(g.id, tanggal), warga_id: w.id, pengepul_id: petugasHariItu,
        nomor: nomorNota(tanggal, g.nama, w.no), total, dibayar_pada: dibayar, dibuka_pada: new Date(dibayar.getTime() + 600_000),
        // Nota terakhir Mbak Sari sengaja belum disetujui supaya tombolnya bisa dicoba.
        disetujui_pada: w.id === sari && minggu === 1 ? null : new Date(dibayar.getTime() + 900_000),
      });
      // Sebagian warga menyisihkan separuh hasilnya untuk kas gang. Satu yang terakhir menunggu diterima pengelola.
      if (w.id !== sari && total >= 6000 && acakKas() < 0.4) {
        const diterima = minggu === 1 ? null : new Date(dibayar.getTime() + 7_200_000);
        kas.push({ gang_id: g.id, setoran_id: setoranId, jumlah: Math.floor(total / 2000) * 1000, keperluan: '', dibuat: new Date(dibayar.getTime() + 900_000), diterima_pada: diterima });
      }
      if (g.nama === 'Gang Mawar' && w.no === 5 && minggu === 1) {
        laporan.push({ setoran_id: setoranId, hal: 'berat', isi: 'Kardusnya saya timbang di rumah 5 kg, di nota tertulis kurang.', dibuat: new Date(dibayar.getTime() + 3_600_000) });
      }
    });
  }

  const peta = new Map<string, string>();
  const idKunjungan = (gangId: string, tanggal: string) => {
    const kunci = gangId + tanggal;
    if (!peta.has(kunci)) peta.set(kunci, randomUUID());
    return peta.get(kunci)!;
  };
  function kunjungi(g: (typeof gang)[number], tanggal: string, petugasHariItu: string, datang: boolean, berhalangan = '') {
    const mulaiJam = waktuWib(tanggal, g.jam).getTime();
    const tiba = datang ? new Date(mulaiJam + Math.round(acak() * 9) * 60_000) : null;
    kunjungan.push({
      id: idKunjungan(g.id, tanggal), gang_id: g.id, tanggal, jam: g.jam, pengepul_tetap_id: g.petugas, pengepul_id: petugasHariItu,
      berhalangan_pada: berhalangan ? new Date(mulai.getTime() - 5 * 3_600_000) : null, alasan: berhalangan,
      konfirmasi_pada: datang ? new Date(mulaiJam - 15 * 3_600_000) : null,
      tiba_pada: tiba, selesai_pada: tiba && new Date(tiba.getTime() + 48 * 60_000),
    });
  }

  const ruteRabu = gang.filter((g) => g.hari === 3);
  const ruteSabtu = gang.filter((g) => g.hari === 6);
  for (let lalu = 8; lalu >= 1; lalu--) {
    const tr = tambahHari(rabu, -7 * lalu);
    const ts = tambahHari(sabtu, -7 * lalu);
    const beratRabu = BERAT_RABU[8 - lalu]!;
    const diganti = lalu === 3;
    ruteRabu.forEach((g) => kunjungi(g, tr, diganti ? petugas.rudi : g.petugas, beratRabu > 0, diganti ? 'Ada acara keluarga' : ''));
    ruteSabtu.forEach((g) => kunjungi(g, ts, g.petugas, true));
    if (beratRabu > 0) isiRute(ruteRabu, tr, beratRabu, diganti ? petugas.rudi : petugas.slamet, lalu);
    isiRute(ruteSabtu, ts, BERAT_SABTU[8 - lalu]!, petugas.rudi, lalu);
  }
  for (const g of gang) {
    const tanggal = g.hari === 3 ? rabu : sabtu;
    // Pak Rudi berhalangan Sabtu ini, supaya pengelola punya pekerjaan nyata untuk dicoba.
    kunjungi(g, tanggal, g.petugas, false, g.hari === 6 ? 'Motor masuk bengkel' : '');
    for (const [no, kantong] of Object.entries(TANDA_DEPAN[g.nama] ?? {})) {
      const w = g.warga.find((x) => x.no === Number(no))!;
      const isi = jenis.filter((j, i) => i === 0 || acak() < 0.4).map((j) => j.id);
      tanda.push({ kunjungan_id: idKunjungan(g.id, tanggal), warga_id: w.id, kantong, jenis_perkiraan: `{${isi.join(',')}}`,
        bantu_angkat: PERMINTAAN[w.nama]?.bantu ?? false, titip_no: PERMINTAAN[w.nama]?.titip ?? null, catatan: PERMINTAAN[w.nama]?.catatan ?? '', dibuat: new Date(mulai.getTime() - (20 + Math.round(acak() * 300)) * 60_000) });
    }
  }

  // Dua rumah yang dilewati Sabtu lalu, dan kas yang sudah dipakai sekali.
  const mawar = gang[3]!;
  for (const [nama, sebab] of [['Bu Rini', 'Pagar terkunci, tidak ada orang'], ['Pak Toni', 'Barang belum dikeluarkan']] as const) {
    const w = mawar.warga.find((x) => x.nama === nama)!;
    const kunjunganId = idKunjungan(mawar.id, tambahHari(sabtu, -7));
    if (!setoran.some((x) => (x as { warga_id: string; kunjungan_id: string }).warga_id === w.id && (x as { kunjungan_id: string }).kunjungan_id === kunjunganId)) {
      lewat.push({ kunjungan_id: kunjunganId, warga_id: w.id, alasan: sebab, dibuat: waktuWib(tambahHari(sabtu, -7), '07:40') });
    }
  }
  for (const g of gang) {
    const masuk = kas.filter((x) => x.gang_id === g.id && x.diterima_pada).reduce((n, x) => n + x.jumlah, 0);
    if (masuk >= 15_000) {
      const pada = new Date(mulai.getTime() - 4 * 86_400_000);
      kas.push({ gang_id: g.id, setoran_id: null, jumlah: -10_000, keperluan: 'Ganti lampu jalan', dibuat: pada, diterima_pada: pada });
    }
  }

  const j = JSON.stringify;
  await q`insert into gang (id, wilayah_id, nama, kode, jumlah_rumah, urutan)
    select id, ${wilayahId}::uuid, nama, kode, rumah, urutan
    from jsonb_to_recordset(${j(gang)}::text::jsonb) x(id uuid, nama text, kode text, rumah smallint, urutan smallint)`;
  await q`insert into profil (id, wilayah_id, gang_id, peran, nama, no_rumah, patokan)
    select * from jsonb_to_recordset(${j(profil)}::text::jsonb) x(id uuid, wilayah_id uuid, gang_id uuid, peran peran, nama text, no_rumah smallint, patokan text)`;
  await q`insert into jadwal (gang_id, pengepul_id, hari, jam, mulai)
    select id, petugas, hari, jam, ${tambahHari(rabu, -56)}::date
    from jsonb_to_recordset(${j(gang)}::text::jsonb) x(id uuid, petugas uuid, hari smallint, jam time)`;
  await q`insert into jenis_barang (id, wilayah_id, nama, ikon, urutan)
    select id, ${wilayahId}::uuid, nama, ikon, urutan from jsonb_to_recordset(${j(jenis)}::text::jsonb) x(id uuid, nama text, ikon text, urutan smallint)`;
  await q`insert into harga (jenis_id, pengepul_id, per_kg, berlaku_mulai)
    select jenis_id, pengepul_id, per_kg, ${awal}::timestamptz from jsonb_to_recordset(${j(harga)}::text::jsonb) x(jenis_id uuid, pengepul_id uuid, per_kg integer)`;
  await q`insert into kunjungan (id, gang_id, tanggal, jam, pengepul_tetap_id, pengepul_id, berhalangan_pada, alasan, konfirmasi_pada, tiba_pada, selesai_pada)
    select * from jsonb_to_recordset(${j(kunjungan)}::text::jsonb)
      x(id uuid, gang_id uuid, tanggal date, jam time, pengepul_tetap_id uuid, pengepul_id uuid, berhalangan_pada timestamptz, alasan text, konfirmasi_pada timestamptz, tiba_pada timestamptz, selesai_pada timestamptz)`;
  await q`insert into tanda_ada (kunjungan_id, warga_id, kantong, jenis_perkiraan, bantu_angkat, titip_no, catatan, dibuat)
    select kunjungan_id, warga_id, kantong, jenis_perkiraan::uuid[], bantu_angkat, titip_no, catatan, dibuat
    from jsonb_to_recordset(${j(tanda)}::text::jsonb)
      x(kunjungan_id uuid, warga_id uuid, kantong smallint, jenis_perkiraan text, bantu_angkat boolean, titip_no smallint, catatan text, dibuat timestamptz)`;
  await q`insert into setoran (id, kunjungan_id, warga_id, pengepul_id, nomor, total, dibayar_pada, dibuka_pada, disetujui_pada)
    select * from jsonb_to_recordset(${j(setoran)}::text::jsonb)
      x(id uuid, kunjungan_id uuid, warga_id uuid, pengepul_id uuid, nomor text, total integer, dibayar_pada timestamptz, dibuka_pada timestamptz, disetujui_pada timestamptz)`;
  await q`insert into setoran_item (setoran_id, jenis_id, berat_kg, harga_per_kg)
    select * from jsonb_to_recordset(${j(item)}::text::jsonb) x(setoran_id uuid, jenis_id uuid, berat_kg numeric, harga_per_kg integer)`;
  await q`insert into laporan (setoran_id, hal, isi, dibuat)
    select * from jsonb_to_recordset(${j(laporan)}::text::jsonb) x(setoran_id uuid, hal text, isi text, dibuat timestamptz)`;

  await q`insert into kas_gang (gang_id, setoran_id, jumlah, keperluan, dibuat, diterima_pada)
    select * from jsonb_to_recordset(${j(kas)}::text::jsonb) x(gang_id uuid, setoran_id uuid, jumlah integer, keperluan text, dibuat timestamptz, diterima_pada timestamptz)`;
  await q`insert into lewat (kunjungan_id, warga_id, alasan, dibuat)
    select * from jsonb_to_recordset(${j(lewat)}::text::jsonb) x(kunjungan_id uuid, warga_id uuid, alasan text, dibuat timestamptz)`;
  await q`insert into pengumuman (wilayah_id, isi, dibuat, sampai)
    values (${wilayahId}, 'Minggu ini ada kerja bakti setelah jemputan. Jadwal pengepul tidak berubah.', ${new Date(mulai.getTime() - 86_400_000)}, ${sabtu}::date)`;

  return { wilayahId, orang: { warga: sari, pengepul: petugas.slamet, pengelola } };
}

/** '0601-MEL-07': tanggal, tiga huruf gang, nomor rumah. Cukup pendek untuk disebut lewat telepon. */
export function nomorNota(tanggal: string, namaGang: string, noRumah: number): string {
  const gang = namaGang.replace(/^(gang|gg\.?)\s+/i, '').replace(/[^a-z0-9]/gi, '').slice(0, 3).toUpperCase();
  return `${tanggal.slice(8, 10)}${tanggal.slice(5, 7)}-${gang}-${String(noRumah).padStart(2, '0')}`;
}

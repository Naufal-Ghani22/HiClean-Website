import { rupiah } from './angka.ts';
import { hariTanggal, jamIndo } from './waktu.ts';

/** Teks untuk ditempel di grup WhatsApp. Tanda bintang menjadi huruf tebal di WhatsApp. */
export function teksPengingat(d: { gang: string; tanggal: string; jam: string; pengepul: string; harga: { nama: string; per_kg: number | null }[]; alamat: string; kode: string }): string {
  return [
    `*Jemput barang bekas ${d.gang}*`,
    `${hariTanggal(d.tanggal)}, pukul ${jamIndo(d.jam)}`,
    `${d.pengepul} tetap lewat, berapa pun isinya.`,
    '',
    'Harga per kg:',
    ...d.harga.filter((h) => h.per_kg !== null).map((h) => `- ${h.nama} ${rupiah(h.per_kg!)}`),
    '',
    `Tandai barangmu sebelum pukul 20.00 malam sebelumnya di ${d.alamat}`,
    `Belum punya akun? Kode gang: *${d.kode}*`,
  ].join('\n');
}

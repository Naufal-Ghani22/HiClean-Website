import { barisUnduhan } from '@/lib/data/rt';
import { pengguna } from '@/lib/sesi';

/** Tanda kutip dan awalan rumus dijinakkan supaya aman dibuka di Excel. */
const sel = (n: string | number): string => {
  const s = typeof n === 'number' ? String(n).replace('.', ',') : /^[=+\-@]/.test(n) ? `'${n}` : n;
  return `"${s.replaceAll('"', '""')}"`;
};

export async function GET() {
  const p = await pengguna();
  if (p?.peran !== 'pengelola') return new Response('Tidak diizinkan', { status: 403 });
  const baris = await barisUnduhan(p);
  const kepala = ['Tanggal', 'Gang', 'No rumah', 'Warga', 'Pengepul', 'Nomor nota', 'Jenis', 'Berat (kg)', 'Harga per kg', 'Subtotal'];
  const isi = baris.map((b) => [b.tanggal, b.gang, b.no_rumah, b.warga, b.pengepul, b.nomor, b.jenis, b.berat, b.harga, b.subtotal]);
  const csv = `\uFEFF${[kepala, ...isi].map((r) => r.map(sel).join(';')).join('\r\n')}`;
  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="rekap-ecova-${p.hariIni}.csv"`,
      'cache-control': 'no-store',
    },
  });
}

import { CalendarCheck } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { KARTU } from '@/komponen/dasar/gaya';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { bacaHadir, DeretHadir, LencanaHadir } from '@/komponen/Status';
import { riwayatGang } from '@/lib/data/warga';
import { sebutJarak } from '@/lib/jarak';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { hariTanggal, jamIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Riwayat kedatangan' };

export default async function Riwayat() {
  const p = await wajib('warga');
  const semua = (await riwayatGang(p)).filter((k) => bacaStatus(k, p.sekarang) !== 'hari_ini');
  if (!semua.length) return <div className="max-w-[720px]"><KepalaHalaman judul="Riwayat" /><Kosong ikon={<CalendarCheck weight="fill" size={32} />} judul="Belum ada kunjungan">Setiap kedatangan petugas tercatat di sini mulai jemputan pertama.</Kosong></div>;
  const datang = semua.filter((k) => bacaHadir(k) !== 'tidak').length;
  return (
    <div className="max-w-[820px]">
      <KepalaHalaman judul={`Datang ${datang} dari ${semua.length} minggu`} keterangan={`Catatan kedatangan di ${p.nama_gang}. Jam tibanya diambil dari server.`} />
      <div className={`${KARTU} mb-6 p-5 sm:p-7`}><DeretHadir riwayat={semua.slice(0, 8).reverse()} sekarang={p.sekarang} /></div>
      <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
        {semua.map((k) => (
          <li key={k.id} className="flex items-center justify-between gap-4 py-4">
            <span className="min-w-0"><b className="block text-[17px]">{hariTanggal(k.tanggal)}</b>
              <span className="text-abu">{k.tiba_pada ? `${k.pengepul} tiba ${jamIndo(k.tiba_pada)}${k.tiba_jarak_m !== null ? `, ${sebutJarak(k.tiba_jarak_m)} dari titik gang` : ''}` : k.alasan ? `${k.pengepul} berhalangan: ${k.alasan}` : 'Tidak ada yang datang sampai hari berakhir'}</span></span>
            <LencanaHadir k={k} />
          </li>
        ))}
      </ul>
    </div>
  );
}

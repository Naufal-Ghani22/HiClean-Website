import { CalendarCheck } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { KARTU } from '@/komponen/dasar/gaya';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { bacaHadir, DeretHadir, LencanaHadir } from '@/komponen/Status';
import { riwayatGang } from '@/lib/data/warga';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { hariTanggal, jamIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Riwayat kedatangan' };

export default async function Riwayat() {
  const p = await wajib('warga');
  const semua = (await riwayatGang(p)).filter((k) => bacaStatus(k, p.sekarang) !== 'hari_ini');
  const datang = semua.filter((k) => bacaHadir(k) !== 'tidak').length;
  return (
    <div className="max-w-[860px]">
      <KepalaHalaman judul={semua.length ? `Pengepul datang ${datang} dari ${semua.length} kali` : 'Riwayat kedatangan'}
        keterangan={`Catatan ${p.nama_gang} ini sama untuk semua warga, dan tidak ada yang bisa menghapusnya.`} />
      {semua.length === 0 ? (
        <Kosong ikon={<CalendarCheck weight="fill" size={32} />} judul="Belum ada kunjungan">Setiap jemputan tercatat di sini, termasuk kalau pengepul tidak datang.</Kosong>
      ) : (
        <>
          <div className={`${KARTU} mb-5 p-5 sm:p-7`}><DeretHadir riwayat={semua.slice(0, 8).reverse()} sekarang={p.sekarang} /></div>
          <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
            {semua.map((k) => (
              <li key={k.id} className="flex min-h-[68px] items-center justify-between gap-4 py-3">
                <span><b className="block text-[17px]">{hariTanggal(k.tanggal)}</b>{k.tiba_pada && <span className="text-abu">{k.pengepul}, pukul {jamIndo(k.tiba_pada)}</span>}</span>
                <LencanaHadir k={k} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

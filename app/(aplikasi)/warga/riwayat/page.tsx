import { CalendarCheck } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { CincinTarget } from '@/komponen/dasar/GrafikDasbor';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { bacaHadir, DeretHadir, LencanaHadir } from '@/komponen/Status';
import { riwayatGang } from '@/lib/data/warga';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { hariTanggal, jamIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Riwayat Kedatangan' };

const KARTU_KORPORAT = 'rounded-[18px] border border-[#e5e9f0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]';

export default async function Riwayat() {
  const p = await wajib('warga');
  const semua = (await riwayatGang(p)).filter((k) => bacaStatus(k, p.sekarang) !== 'hari_ini');
  const datang = semua.filter((k) => bacaHadir(k) !== 'tidak').length;
  const tidakDatang = semua.length - datang;
  const tingkat = semua.length > 0 ? Math.round((datang / semua.length) * 100) : 100;

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Riwayat Kedatangan Petugas"
        keterangan="Pantau ketepatan jadwal kedatangan petugas di lingkungan Anda setiap minggu."
      />

      {semua.length > 0 && (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.4fr] lg:items-stretch">
          <div className={`${KARTU_KORPORAT} flex flex-col justify-between gap-4 p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-semibold text-abu">Tingkat Kehadiran Petugas</p>
              <span className="rounded-full bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-bold text-[#168f4d]">
                {tingkat >= 80 ? 'Sangat Baik' : 'Perlu Pantau'}
              </span>
            </div>
            <CincinTarget
              persen={tingkat}
              judul={`${datang} dari ${semua.length} jadwal hadir`}
              subjudul={tidakDatang > 0 ? `${tidakDatang} minggu tercatat tidak datang` : 'Seluruh jadwal terpenuhi'}
            />
          </div>
          <div className={`${KARTU_KORPORAT} flex flex-col justify-between p-5`}>
            <p className="mb-3 text-[12px] font-semibold text-abu">Rekam 8 Kunjungan Terakhir</p>
            <DeretHadir riwayat={semua.slice(0, 8).reverse()} sekarang={p.sekarang} />
          </div>
        </section>
      )}

      {semua.length === 0 ? (
        <Kosong ikon={<CalendarCheck weight="fill" size={28} />} judul="Belum ada riwayat kunjungan">
          Setiap kedatangan petugas tercatat otomatis di sini mulai penjemputan pertama.
        </Kosong>
      ) : (
        <section className={`${KARTU_KORPORAT} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-garis px-6 py-4">
            <h2 className="font-sans text-[16px] font-bold text-tinta">Log Kunjungan Mingguan</h2>
            <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-[12px] font-semibold text-tinta">
              {semua.length} minggu
            </span>
          </div>
          <ul className="divide-y divide-garis">
            {semua.map((k) => (
              <li key={k.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div>
                  <b className="block text-[15px] font-semibold text-tinta">{hariTanggal(k.tanggal)}</b>
                  {k.tiba_pada ? (
                    <span className="text-[13px] text-abu">
                      Petugas {k.pengepul} · Tiba pukul {jamIndo(k.tiba_pada)} WIB
                    </span>
                  ) : (
                    <span className="text-[13px] text-abu">Tidak ada konfirmasi kedatangan hingga batas hari</span>
                  )}
                </div>
                <LencanaHadir k={k} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

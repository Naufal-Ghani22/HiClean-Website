import { ChatCircleText } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { KARTU } from '@/komponen/dasar/gaya';
import { KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { LembarNota } from '@/komponen/Nota';
import { JawabLaporan } from '@/komponen/rt/Formulir';
import { daftarLaporan } from '@/lib/data/rt';
import { bacaNota } from '@/lib/data/umum';
import { wajib } from '@/lib/sesi';
import { hariTanggal } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Laporan nota' };
const HAL: Record<string, string> = { berat: 'Beratnya tidak cocok', harga: 'Harganya tidak cocok', uang: 'Uangnya tidak cocok', lainnya: 'Ada yang tidak cocok' };

export default async function Laporan() {
  const p = await wajib('pengelola');
  const semua = await daftarLaporan(p);
  const buka = semua.filter((l) => !l.selesai_pada);
  const beres = semua.filter((l) => l.selesai_pada);
  const nota = new Map(await Promise.all(buka.slice(0, 10).map(async (l) => [l.id, await bacaNota(p, l.setoran_id)] as const)));
  return (
    <div>
      <KepalaHalaman judul={buka.length ? `${buka.length} nota perlu dicocokkan` : 'Laporan nota'} keterangan={buka.length ? 'Tanyakan ke kedua pihak, lalu tulis hasilnya. Warga membaca jawabanmu di notanya.' : undefined} />
      {semua.length === 0 && <Kosong ikon={<ChatCircleText weight="fill" size={32} />} judul="Semua nota cocok">Kalau warga menemukan berat atau uang yang berbeda, laporannya masuk ke sini.</Kosong>}
      <ul className="grid gap-10">
        {buka.map((l) => (
          <li key={l.id} className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_440px] lg:items-start">
            <div className={`${KARTU} p-6 sm:p-8`}>
              <h2 className="text-[26px]">{HAL[l.hal]}</h2>
              <p className="mt-1 text-abu">{l.warga}, {l.gang} No. {l.no_rumah} | ditimbang {l.pengepul}</p>
              {l.isi && <blockquote className="my-6 rounded-sedang bg-kuning-muda p-5 text-[17px]">{l.isi}</blockquote>}
              <JawabLaporan id={l.id} />
            </div>
            {nota.get(l.id) && <LembarNota n={nota.get(l.id)!} />}
          </li>
        ))}
      </ul>
      {beres.length > 0 && (
        <section className="mt-12 max-w-[860px]"><h2 className="mb-3.5 text-[23px]">Sudah selesai</h2>
          <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>{beres.map((l) => <li key={l.id} className="py-4"><b className="block">{l.warga}, {l.gang} No. {l.no_rumah}</b><span className="text-abu">{hariTanggal(l.tanggal)} | {HAL[l.hal]}</span><p className="mt-1.5">{l.tanggapan}</p></li>)}</ul>
        </section>
      )}
    </div>
  );
}

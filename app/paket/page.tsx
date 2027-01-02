import { Check, Clock, Minus } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiSitus } from '@/komponen/muka/KakiSitus';
import { KARTU, tombol } from '@/komponen/dasar/gaya';

export const metadata: Metadata = { title: 'Paket', description: 'Warga dan RT memakai ECOVA tanpa biaya. Kawasan, pemerintah daerah, dan industri memakai paket berbayar.' };

const PAKET = [
  { nama: 'RT dan RW', harga: 'Rp0', satuan: 'ditopang mitra offtaker', untuk: 'Semua warganya ikut memakai tanpa biaya.', tombol: 'Daftarkan RT', ke: '/daftar/rt', utama: true },
  { nama: 'Kawasan', harga: 'Rp690.000', satuan: 'per kawasan tiap bulan', untuk: 'Perumahan dan apartemen, sampai 10 klaster.', tombol: 'Ajukan untuk kawasan', ke: '/mitra?segmen=kawasan', utama: false },
  { nama: 'Pemda dan industri', harga: 'Kustom', satuan: 'kontrak tahunan', untuk: 'Dinas lingkungan hidup dan pabrik daur ulang.', tombol: 'Hubungi kami', ke: '/mitra?segmen=pemda', utama: false },
];
type Isi = 'ada' | 'rencana' | 'tidak';
/** `rencana` berarti belum bisa dipakai di aplikasi saat ini. */
const BANDING: [string, Isi, Isi, Isi][] = [
  ['Jadwal tetap, peta rute, dan pengganti petugas', 'ada', 'ada', 'ada'],
  ['Nota dan laporan nota yang tidak cocok', 'ada', 'ada', 'ada'],
  ['Mencatat warga tanpa HP', 'ada', 'ada', 'ada'],
  ['Poster gang, stiker rumah, dan unduhan CSV', 'ada', 'ada', 'ada'],
  ['Kas gang dan pengumuman', 'ada', 'ada', 'ada'],
  ['Satu layar untuk banyak klaster', 'tidak', 'rencana', 'rencana'],
  ['Laporan lingkungan berkala', 'tidak', 'rencana', 'rencana'],
  ['Perkiraan pasokan mingguan untuk pabrik', 'tidak', 'tidak', 'rencana'],
  ['Pendampingan di lapangan', 'tidak', 'tidak', 'rencana'],
];
const TANDA: Record<Isi, React.ReactNode> = {
  ada: <span className="inline-flex items-center gap-2 font-bold text-hutan"><Check weight="bold" size={19} />Ada</span>,
  rencana: <span className="inline-flex items-center gap-2 text-abu"><Clock weight="fill" size={19} />Menyusul</span>,
  tidak: <span className="text-abu/50"><Minus weight="bold" size={19} /><span className="sr-only">Tidak ada</span></span>,
};

export default function Paket() {
  return (
    <>
      <BilahAtas />
      <main>
        <section className="px-5 pt-14 pb-16 sm:px-8 lg:pt-20">
          <div className="mx-auto max-w-[1240px]">
            <h1 className="max-w-[15ch] text-[clamp(40px,6vw,80px)] leading-[0.98]">Gratis untuk warga dan RT</h1>
            <div className="mt-12 grid gap-4 lg:grid-cols-[1.25fr_1fr_1fr]">
              {PAKET.map((p) => (
                <article key={p.nama} className={`flex flex-col rounded-besar p-7 sm:p-8 ${p.utama ? 'gradasi-hutan text-white' : 'bg-white'}`}>
                  <h2 className="text-[24px]">{p.nama}</h2>
                  <p className="angka mt-8 text-[clamp(40px,4.4vw,58px)]">{p.harga}</p>
                  <p className={`mt-2 ${p.utama ? 'text-white/85' : 'text-abu'}`}>{p.satuan}</p>
                  <p className="mt-6 mb-9 text-[18px]">{p.untuk}</p>
                  <Link href={p.ke} className={tombol(p.utama ? 'aksi' : 'lembut', 'besar', 'mt-auto')}>{p.tombol}</Link>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section aria-labelledby="judul-banding" className="px-5 pb-20 sm:px-8 lg:pb-28">
          <div className="mx-auto max-w-[1240px]">
            <h2 id="judul-banding" className="text-[clamp(28px,3.4vw,42px)]">Isi tiap paket</h2>
            <p className="mt-2 text-[17px] text-abu">Yang bertanda menyusul belum bisa dipakai di aplikasi.</p>
            <div role="region" aria-labelledby="judul-banding" tabIndex={0} className={`${KARTU} relative mt-6 overflow-x-auto`}>
              <table className="w-full min-w-[680px] text-left">
                <thead><tr className="text-[17px]">{['', 'RT dan RW', 'Kawasan', 'Pemda dan industri'].map((t, i) => <th key={i} scope="col" className="px-6 pt-6 pb-4 font-bold">{t || <span className="sr-only">Kemampuan</span>}</th>)}</tr></thead>
                <tbody>{BANDING.map(([n, ...k]) => <tr key={n} className="border-t border-garis transition-colors hover:bg-latar"><th scope="row" className="px-6 py-4 font-medium">{n}</th>{k.map((x, i) => <td key={i} className="px-6 py-4">{TANDA[x]}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
      <KakiSitus />
    </>
  );
}

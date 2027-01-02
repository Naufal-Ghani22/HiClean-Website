import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

const PAKET = [
  { nama: 'Warga', untuk: 'Melihat jadwal, menandai barang, menyimpan nota', harga: 'Rp0', satuan: 'selamanya', ke: '/daftar' },
  { nama: 'RT dan RW', untuk: 'Mengatur jadwal, petugas, harga, dan kas gang', harga: 'Rp0', satuan: 'ditopang mitra offtaker', ke: '/daftar/rt' },
  { nama: 'Kawasan', untuk: 'Perumahan, apartemen, sampai 10 klaster', harga: 'Rp690rb', satuan: 'per kawasan tiap bulan', ke: '/mitra?segmen=kawasan' },
  { nama: 'Pemda dan industri', untuk: 'Dinas lingkungan hidup dan pabrik daur ulang', harga: 'Kustom', satuan: 'kontrak tahunan', ke: '/mitra?segmen=pemda' },
];

export function PaketHarga() {
  return (
    <section id="paket" aria-labelledby="judul-paket" className="scroll-mt-20 bg-white px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1240px]">
        <h2 id="judul-paket" className="max-w-[17ch] text-[clamp(36px,5vw,64px)] leading-[1]">Warga dan RT tidak membayar</h2>
        <ul className="mt-10 border-t border-garis">
          {PAKET.map((p) => (
            <li key={p.nama} className="border-b border-garis">
              <Link href={p.ke} className="sapu group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-6 sm:px-5 lg:grid-cols-[1fr_1.5fr_1fr_24px] lg:py-8">
                <b className="font-rambu text-[clamp(23px,2.6vw,32px)] leading-tight font-extrabold">{p.nama}</b>
                <span className="text-abu transition-colors group-hover:text-white/85 max-lg:order-3 max-lg:col-span-2 lg:text-[17px]">{p.untuk}</span>
                <span className="text-right lg:text-left"><b className="angka block text-[clamp(23px,2.6vw,32px)]">{p.harga}</b><span className="text-[15px] text-abu transition-colors group-hover:text-white/85">{p.satuan}</span></span>
                <ArrowRight weight="bold" size={22} className="maju max-lg:hidden" />
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/paket" className="mt-6 inline-flex min-h-11 items-center font-bold text-hutan hover:underline">Lihat isi tiap paket</Link>
      </div>
    </section>
  );
}

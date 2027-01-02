import Image from 'next/image';
import Link from 'next/link';
import senja from '@/public/foto/senja.webp';
import { Logo, Pickup } from '../dasar/Logo';
import { tombol } from '../dasar/gaya';

const TAUTAN = [
  ['Coba tanpa daftar', '/coba'], ['Daftar warga', '/daftar'], ['Daftarkan RT', '/daftar/rt'], ['Paket', '/paket'],
  ['Kerja sama', '/mitra'], ['Tentang', '/tentang'], ['Privasi', '/privasi'], ['Ketentuan', '/ketentuan'], ['Kredit foto', '/kredit'],
];

export function KakiSitus({ ajakan = true }: { ajakan?: boolean }) {
  return (
    <footer>
      {ajakan && (
        <section className="relative overflow-hidden bg-rimba px-5 pt-24 text-white sm:px-8 lg:pt-40">
          <div aria-hidden="true" className="foto-geser absolute inset-x-0 -inset-y-[12%]"><Image src={senja} alt="" fill sizes="100vw" className="object-cover object-[70%_50%]" /></div>
          <div aria-hidden="true" className="tirai-senja absolute inset-0" />
          <div className="relative mx-auto max-w-[1240px]">
            <h2 className="max-w-[15ch] text-[clamp(38px,6vw,72px)] leading-[1]">Pilih satu hari untuk gangmu.</h2>
            <div className="mt-9 flex flex-wrap gap-3"><Link href="/daftar/rt" className={tombol('aksi')}>Daftarkan RT</Link><Link href="/coba" className={tombol('terang', 'besar', 'border border-white/25 backdrop-blur-md')}>Coba dulu tanpa daftar</Link></div>
            <div aria-hidden="true" className="relative mt-16 h-[92px] border-b-[3px] border-pucuk/50"><Pickup badan="#ffffff" muatan="#7fe3a4" className="pickup-lewat absolute bottom-[-3px] left-0 h-[84px]" /></div>
          </div>
        </section>
      )}
      <div className="bg-white px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-start justify-between gap-x-12 gap-y-7">
          <div><Logo className="h-9" /><p className="mt-3 text-[15px] text-abu">Dibuat tim ECOVA untuk ITC 9.0, 2027</p></div>
          <ul className="grid grid-cols-2 gap-x-8 sm:grid-cols-5 sm:gap-x-10">{TAUTAN.map(([n, k]) => <li key={k}><Link href={k!} className="inline-flex min-h-11 items-center text-abu transition-colors hover:text-hutan">{n}</Link></li>)}</ul>
        </div>
      </div>
    </footer>
  );
}

'use client';
import { ArrowDownRight } from '@phosphor-icons/react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import latar from '@/public/foto/siang.webp';
import kelola from '@/public/mockup/kelola.webp';
import { tombol } from '../dasar/gaya';

const LANGKAH = [
  ['Daftarkan gangmu', 'Tulis nama gang dan jumlah rumahnya. Denah dan rutenya tersusun sendiri.'],
  ['Pilih satu hari', 'Tentukan hari, jam, dan petugasnya. Minggu berikutnya jadwalnya sudah ada tanpa diatur ulang.'],
  ['Tempel posternya', 'Warga memindai kode QR di poster dan langsung masuk ke gang yang benar.'],
  ['Pantau dari satu layar', 'Jam datang dan nota terkumpul sendiri. Rekapnya bisa diunduh ke tabel kapan saja.'],
] as const;

/** Empat langkah pengelola RT di sebelah layar aslinya. */
export function AturSekali() {
  const [buka, setBuka] = useState(0);
  return (
    <section id="rt" aria-labelledby="judul-rt" className="relative scroll-mt-20 overflow-hidden bg-latar px-5 py-20 sm:px-8 lg:py-32">
      <Image src={latar} alt="" aria-hidden="true" fill sizes="100vw" className="foto-samar object-cover object-bottom" />
      <div className="relative mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-14">
        <div>
          <h2 id="judul-rt" className="max-w-[12ch] text-[clamp(36px,4.8vw,62px)] leading-[1]">Atur sekali, jalan tiap minggu</h2>
          <ol className="mt-9 border-t border-hutan/18">
            {LANGKAH.map(([judul, isi], i) => {
              const aktif = buka === i;
              return (
                <li key={judul} className="border-b border-hutan/18">
                  <h3><button type="button" aria-expanded={aktif} aria-controls={`langkah-${i}`} onClick={() => setBuka(aktif ? -1 : i)} className="group flex min-h-[70px] w-full items-center gap-4 text-left">
                    <span className={`angka w-7 shrink-0 pt-1 text-[22px] transition-colors ${aktif ? 'text-hutan' : 'text-abu'}`}>{i + 1}</span>
                    <span className="flex-1 pt-1 text-[21px] leading-snug">{judul}</span>
                    <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color,rotate] duration-300 ease-rem ${aktif ? 'rotate-90 bg-hutan text-white' : 'bg-white text-hutan group-hover:bg-embun'}`}><ArrowDownRight weight="bold" size={18} /></span>
                  </button></h3>
                  <div id={`langkah-${i}`} className={`grid transition-[grid-template-rows,visibility] duration-300 ease-rem ${aktif ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}><p className="overflow-hidden pl-11 text-[17px] text-abu"><span className="block max-w-[42ch] pb-6">{isi}</span></p></div>
                </li>
              );
            })}
          </ol>
          <Link href="/daftar/rt" className={tombol('utama', 'besar', 'mt-8')}>Daftarkan RT</Link>
        </div>
        <Image src={kelola} alt="Papan pengelola RT di laptop, dengan peta rute dan empat hal yang perlu dicek" sizes="(min-width: 1024px) 860px, 120vw" className="naik-pelan h-auto w-full max-w-none max-lg:-mx-[6%] max-lg:w-[112%] lg:w-[116%]" />
      </div>
    </section>
  );
}

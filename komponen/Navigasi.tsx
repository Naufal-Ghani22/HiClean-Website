'use client';
import {
  CalendarCheck, CalendarDots, ChartBar, ChatCircleText, DotsThreeOutline, House, MapTrifold, Receipt, Signpost, Tag, Truck, UserCircle, UsersThree, Binoculars, type Icon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Peran } from '@/lib/kunjungan';
import { Lembar } from './dasar/Lembar';
import { Logo } from './dasar/Logo';

/** `lebih` berarti di HP butir itu pindah ke lembar Lainnya, supaya bilah bawah tetap lima. */
interface Butir { ke: string; nama: string; Ikon: Icon; lebih?: boolean }

const MENU: Record<Peran, Butir[]> = {
  warga: [
    { ke: '/warga', nama: 'Jadwal', Ikon: CalendarDots },
    { ke: '/warga/nota', nama: 'Nota', Ikon: Receipt },
    { ke: '/warga/gang', nama: 'Gang', Ikon: Signpost },
    { ke: '/warga/riwayat', nama: 'Riwayat', Ikon: CalendarCheck },
    { ke: '/warga/akun', nama: 'Akun', Ikon: UserCircle },
  ],
  pengepul: [
    { ke: '/pengepul', nama: 'Jemput', Ikon: Truck },
    { ke: '/pengepul/rute', nama: 'Rute', Ikon: MapTrifold },
    { ke: '/pengepul/rekap', nama: 'Rekap', Ikon: ChartBar },
    { ke: '/pengepul/harga', nama: 'Harga', Ikon: Tag },
    { ke: '/pengepul/akun', nama: 'Akun', Ikon: UserCircle },
  ],
  pengelola: [
    { ke: '/rt', nama: 'Pantau', Ikon: Binoculars },
    { ke: '/rt/gang', nama: 'Gang', Ikon: Signpost },
    { ke: '/rt/petugas', nama: 'Petugas', Ikon: Truck },
    { ke: '/rt/laporan', nama: 'Laporan', Ikon: ChatCircleText },
    { ke: '/rt/warga', nama: 'Warga', Ikon: UsersThree, lebih: true },
    { ke: '/rt/harga', nama: 'Harga', Ikon: Tag, lebih: true },
    { ke: '/rt/riwayat', nama: 'Riwayat', Ikon: ChartBar, lebih: true },
    { ke: '/rt/akun', nama: 'Akun', Ikon: UserCircle, lebih: true },
  ],
};

function Jumlah({ n, className = '' }: { n: number | undefined; className?: string }) {
  if (!n) return null;
  return <b className={`angka grid h-5.5 min-w-5.5 place-items-center rounded-full bg-kuning px-1.5 pt-0.5 text-[14px] text-kopi ${className}`}>{n}<span className="sr-only"> baru</span></b>;
}

export function Navigasi({ peran, nama, tempat, baru }: { peran: Peran; nama: string; tempat: string; baru: Record<string, number> }) {
  const jalur = usePathname();
  const [lainnya, setLainnya] = useState(false);
  useEffect(() => setLainnya(false), [jalur]);
  const menu = MENU[peran];
  const aktif = menu.filter((m) => jalur === m.ke || jalur.startsWith(`${m.ke}/`)).sort((a, b) => b.ke.length - a.ke.length)[0]?.ke ?? menu[0]!.ke;
  const bawah = menu.filter((m) => !m.lebih);
  const lebih = menu.filter((m) => m.lebih);
  const diLebih = lebih.some((m) => m.ke === aktif);
  const lajur = bawah.length + (lebih.length ? 1 : 0);
  const letak = diLebih ? bawah.length : Math.max(0, bawah.findIndex((m) => m.ke === aktif));
  const gayaBawah = (ya: boolean) => `relative flex h-[62px] w-full flex-col items-center gap-0.5 pt-[7px] text-[12px] font-bold transition-colors duration-200 ${ya ? 'text-hutan' : 'text-abu'}`;
  const pil = (ya: boolean) => `grid h-8 w-14 place-items-center rounded-full transition-colors duration-200 ${ya ? 'text-white' : ''}`;

  return (
    <>
      <aside className="tanpa-cetak sticky top-[var(--bilah)] hidden h-[calc(100dvh-var(--bilah))] w-[248px] shrink-0 flex-col overflow-y-auto border-r border-garis bg-white px-4 py-6 lg:flex">
        <Link href={menu[0]!.ke} className="mb-8 ml-3 self-start"><Logo className="h-9" /></Link>
        <nav aria-label="Menu utama" className="relative grid gap-1">
          <span aria-hidden="true" className="gradasi-tombol absolute inset-x-0 top-0 h-12 rounded-sedang transition-transform duration-300 ease-rem" style={{ transform: `translateY(${Math.max(0, menu.findIndex((m) => m.ke === aktif)) * 52}px)` }} />
          {menu.map(({ ke, nama: n, Ikon }) => {
            const ya = aktif === ke;
            return (
              <Link key={ke} href={ke} aria-current={ya ? 'page' : undefined} className={`relative flex h-12 items-center gap-3.5 rounded-sedang px-4 text-[16px] font-bold transition-colors duration-200 ${ya ? 'text-white' : 'text-abu hover:bg-latar hover:text-tinta'}`}>
                <Ikon weight={ya ? 'fill' : 'bold'} size={22} />{n}<Jumlah n={baru[ke]} className="ml-auto" />
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto px-4 pt-6">
          <p className="truncate font-bold">{nama}</p>
          <p className="truncate text-[15px] text-abu">{tempat}</p>
          <Link href="/" className="mt-2 inline-flex min-h-11 items-center gap-2 text-[15px] font-bold text-hutan hover:underline"><House weight="fill" size={18} /> Halaman depan</Link>
        </div>
      </aside>

      {!/\/timbang\//.test(jalur) && (
        <nav aria-label="Menu utama" className="tanpa-cetak fixed inset-x-0 bottom-0 z-30 border-t border-garis bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          <ul className="relative mx-auto grid max-w-[520px] grid-flow-col auto-cols-fr">
            <li aria-hidden="true" className="absolute top-0 left-0 grid h-[46px] place-items-center transition-transform duration-300 ease-rem" style={{ width: `${100 / lajur}%`, transform: `translateX(${letak * 100}%)` }}><span className="gradasi-tombol h-8 w-14 rounded-full" /></li>
            {bawah.map(({ ke, nama: n, Ikon }) => {
              const ya = aktif === ke;
              return <li key={ke}><Link href={ke} aria-current={ya ? 'page' : undefined} className={gayaBawah(ya)}><span className={pil(ya)}><Ikon weight={ya ? 'fill' : 'bold'} size={22} /></span>{n}<Jumlah n={baru[ke]} className="absolute top-1 left-1/2 ml-2" /></Link></li>;
            })}
            {lebih.length > 0 && <li><button type="button" onClick={() => setLainnya(true)} aria-expanded={lainnya} className={gayaBawah(diLebih)}><span className={pil(diLebih)}><DotsThreeOutline weight="fill" size={22} /></span>Lainnya</button></li>}
          </ul>
        </nav>
      )}
      {lebih.length > 0 && (
        <Lembar buka={lainnya} tutup={() => setLainnya(false)} judul="Lainnya">
          <ul className="grid grid-cols-2 gap-2.5">
            {lebih.map(({ ke, nama: n, Ikon }) => <li key={ke}><Link href={ke} className={`flex min-h-[84px] flex-col justify-between rounded-sedang p-4 font-bold ${aktif === ke ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'}`}><Ikon weight="fill" size={24} className={aktif === ke ? 'text-pucuk' : 'text-hutan'} />{n}</Link></li>)}
          </ul>
        </Lembar>
      )}
    </>
  );
}

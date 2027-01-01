'use client';
import { CalendarCheck, CalendarDots, ChartBar, ChatCircleText, Receipt, Tag, Truck, UserCircle, UsersThree, type Icon } from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Peran } from '@/lib/kunjungan';
import { Logo } from './dasar/Logo';

interface Butir { ke: string; nama: string; Ikon: Icon; lebar?: boolean }
const MENU: Record<Peran, Butir[]> = {
  warga: [
    { ke: '/warga', nama: 'Jadwal', Ikon: CalendarDots },
    { ke: '/warga/nota', nama: 'Nota', Ikon: Receipt },
    { ke: '/warga/riwayat', nama: 'Riwayat', Ikon: CalendarCheck },
    { ke: '/warga/akun', nama: 'Akun', Ikon: UserCircle },
  ],
  pengepul: [
    { ke: '/pengepul', nama: 'Jemput', Ikon: Truck },
    { ke: '/pengepul/rekap', nama: 'Rekap', Ikon: ChartBar },
    { ke: '/pengepul/harga', nama: 'Harga', Ikon: Tag },
    { ke: '/pengepul/akun', nama: 'Akun', Ikon: UserCircle },
  ],
  pengelola: [
    { ke: '/rt', nama: 'Jadwal', Ikon: CalendarDots },
    { ke: '/rt/riwayat', nama: 'Riwayat', Ikon: ChartBar },
    { ke: '/rt/harga', nama: 'Harga', Ikon: Tag },
    { ke: '/rt/warga', nama: 'Warga', Ikon: UsersThree },
    { ke: '/rt/laporan', nama: 'Laporan', Ikon: ChatCircleText, lebar: true },
    { ke: '/rt/akun', nama: 'Akun', Ikon: UserCircle },
  ],
};

export function Navigasi({ peran, nama, tempat, notaBaru, contoh }: { peran: Peran; nama: string; tempat: string; notaBaru: number; contoh: boolean }) {
  const jalur = usePathname();
  const menu = MENU[peran];
  const aktif = menu.filter((m) => jalur === m.ke || jalur.startsWith(`${m.ke}/`)).sort((a, b) => b.ke.length - a.ke.length)[0]?.ke
    ?? menu[0]!.ke;
  const sedangMenimbang = /\/timbang\//.test(jalur);

  return (
    <>
      <aside className={`tanpa-cetak sticky hidden w-[248px] shrink-0 flex-col bg-hutan p-5 text-white lg:flex ${contoh ? 'top-[60px] h-[calc(100dvh-60px)]' : 'top-0 h-dvh'}`}>
        <Link href={menu[0]!.ke} className="mt-2 mb-9 ml-2"><Logo putih className="h-9" /></Link>
        <nav aria-label="Menu utama" className="grid gap-1.5">
          {menu.map(({ ke, nama: n, Ikon }) => (
            <Link key={ke} href={ke} aria-current={aktif === ke ? 'page' : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-[13px] px-4 font-bold transition-colors ${aktif === ke ? 'bg-white text-hutan' : 'text-white/85 hover:bg-white/10'}`}>
              <Ikon weight="fill" size={22} /> {n}
              {n === 'Nota' && notaBaru > 0 && <b className="ml-auto rounded-full bg-kuning px-2.5 py-0.5 text-[13px] text-kopi">{notaBaru} baru</b>}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-sedang bg-rimba/60 p-4">
          <p className="font-bold">{nama}</p>
          <p className="text-[15px] text-white/75">{tempat}</p>
        </div>
      </aside>

      {!sedangMenimbang && (
        <nav aria-label="Menu utama" className="tanpa-cetak fixed inset-x-0 bottom-0 z-30 border-t border-garis bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          <ul className="mx-auto flex max-w-[560px]">
            {menu.filter((m) => !m.lebar).map(({ ke, nama: n, Ikon }) => (
              <li key={ke} className="min-w-0 flex-1">
                <Link href={ke} aria-current={aktif === ke ? 'page' : undefined} className={`relative grid min-h-[72px] place-items-center content-center gap-1 text-[13px] font-bold ${aktif === ke ? 'text-hutan' : 'text-[#5f7268]'}`}>
                  <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${aktif === ke ? 'bg-embun' : ''}`}><Ikon weight="fill" size={23} /></span>
                  {n}
                  {n === 'Nota' && notaBaru > 0 && <b className="absolute top-2 left-1/2 ml-2 rounded-full bg-kuning px-1.5 text-[12px] text-kopi">{notaBaru}<span className="sr-only"> nota baru</span></b>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}

'use client';
import {
  CalendarCheck,
  CalendarDots,
  ChartBar,
  ChatCircleText,
  House,
  Receipt,
  Tag,
  Truck,
  UserCircle,
  UsersThree,
  type Icon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Peran } from '@/lib/kunjungan';
import { Logo } from './dasar/Logo';

interface Butir {
  ke: string;
  nama: string;
  Ikon: Icon;
  kategori: string;
  lebar?: boolean;
}

const MENU: Record<Peran, Butir[]> = {
  warga: [
    { ke: '/warga', nama: 'Jadwal', Ikon: CalendarDots, kategori: 'Utama' },
    { ke: '/warga/nota', nama: 'Nota', Ikon: Receipt, kategori: 'Operasional' },
    { ke: '/warga/riwayat', nama: 'Riwayat', Ikon: CalendarCheck, kategori: 'Operasional' },
    { ke: '/warga/akun', nama: 'Akun', Ikon: UserCircle, kategori: 'Pengaturan' },
  ],
  pengepul: [
    { ke: '/pengepul', nama: 'Jemput', Ikon: Truck, kategori: 'Utama' },
    { ke: '/pengepul/rekap', nama: 'Rekap', Ikon: ChartBar, kategori: 'Operasional' },
    { ke: '/pengepul/harga', nama: 'Harga', Ikon: Tag, kategori: 'Operasional' },
    { ke: '/pengepul/akun', nama: 'Akun', Ikon: UserCircle, kategori: 'Pengaturan' },
  ],
  pengelola: [
    { ke: '/rt', nama: 'Jadwal', Ikon: CalendarDots, kategori: 'Utama' },
    { ke: '/rt/riwayat', nama: 'Riwayat', Ikon: ChartBar, kategori: 'Operasional' },
    { ke: '/rt/harga', nama: 'Harga', Ikon: Tag, kategori: 'Operasional' },
    { ke: '/rt/warga', nama: 'Warga', Ikon: UsersThree, kategori: 'Operasional' },
    { ke: '/rt/laporan', nama: 'Laporan', Ikon: ChatCircleText, kategori: 'Kepatuhan', lebar: true },
    { ke: '/rt/akun', nama: 'Akun', Ikon: UserCircle, kategori: 'Pengaturan' },
  ],
};

/** Navigasi samping korporat berkategori untuk desktop, serta bar bawah untuk ponsel. */
export function Navigasi({ peran, nama, tempat, notaBaru, contoh }: { peran: Peran; nama: string; tempat: string; notaBaru: number; contoh: boolean }) {
  const jalur = usePathname();
  const menu = MENU[peran];
  const aktif =
    menu.filter((m) => jalur === m.ke || jalur.startsWith(`${m.ke}/`)).sort((a, b) => b.ke.length - a.ke.length)[0]?.ke ??
    menu[0]!.ke;
  const sedangMenimbang = /\/timbang\//.test(jalur);

  const grup = [...new Set(menu.map((m) => m.kategori))];

  return (
    <>
      <aside
        className={`tanpa-cetak sticky hidden w-[248px] shrink-0 flex-col border-r border-garis bg-white px-4 py-5 text-tinta lg:flex ${
          contoh ? 'top-[60px] h-[calc(100dvh-60px)]' : 'top-0 h-dvh'
        }`}
      >
        <Link href={menu[0]!.ke} className="mb-7 ml-2 self-start">
          <Logo className="h-9" />
        </Link>

        <nav aria-label="Menu utama" className="grid gap-5">
          {grup.map((kat) => (
            <div key={kat}>
              <p className="mb-1.5 px-3 text-[11px] font-bold tracking-wider text-abu/70 uppercase">{kat}</p>
              <div className="grid gap-0.5">
                {menu
                  .filter((m) => m.kategori === kat)
                  .map(({ ke, nama: n, Ikon }) => {
                    const dipilih = aktif === ke;
                    return (
                      <Link
                        key={ke}
                        href={ke}
                        aria-current={dipilih ? 'page' : undefined}
                        className={`flex min-h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] transition-colors ${
                          dipilih
                            ? 'bg-[#eef8f2] font-semibold text-hutan'
                            : 'font-medium text-abu hover:bg-[#f4f6fa] hover:text-tinta'
                        }`}
                      >
                        <Ikon weight={dipilih ? 'fill' : 'regular'} size={19} />
                        <span>{n}</span>
                        {n === 'Nota' && notaBaru > 0 && (
                          <b className="ml-auto rounded-full bg-kuning px-2 py-0.5 text-[11px] text-kopi">{notaBaru}</b>
                        )}
                      </Link>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-auto grid gap-2.5 pt-4">
          <div className="rounded-[12px] border border-garis bg-[#f4f6fa] p-3.5">
            <p className="truncate text-[14px] font-semibold text-tinta">{nama}</p>
            <p className="truncate text-[12px] text-abu">{tempat}</p>
          </div>

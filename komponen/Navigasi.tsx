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

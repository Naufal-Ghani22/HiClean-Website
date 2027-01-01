import { Check } from '@phosphor-icons/react/dist/ssr';
import type { ReactNode } from 'react';
import { Pickup } from './dasar/Logo';
import type { StatusKunjungan } from '@/lib/kunjungan';

export interface RumahDenah { no: number; status: 'terdaftar' | 'menandai' | 'selesai'; kantong?: number; saya?: boolean; nama?: string; ke?: string }

const WARNA = { gelap: { kosong: '#1c6a4e', terdaftar: '#3b8a69', menandai: '#4fd483', selesai: '#a9efc2' }, terang: { kosong: '#e9f1ec', terdaftar: '#c3d8cc', menandai: '#3fc877', selesai: '#0f5c42' } };

/** Atap perisai dilihat dari atas. */
export function Atap({ warna, className = '' }: { warna: string; className?: string }) {
  return (
    <svg viewBox="0 0 46 40" preserveAspectRatio="none" className={`atap ${className}`} style={{ '--atap': warna } as React.CSSProperties} aria-hidden="true">
      <path d="M0 0h46L32 20H14Z" /><path d="M0 0 14 20 0 40Z" /><path d="M0 40 14 20h18l14 20Z" /><path d="M46 0v40L32 20Z" />
    </svg>
  );
}

const letakPickup = (s: StatusKunjungan) => (s === 'selesai' ? 'calc(100% - 62px)' : s === 'tiba' ? '38%' : '4px');

/**
 * Denah satu gang: nomor ganjil di satu sisi, genap di seberangnya, seperti penomoran rumah sungguhan.
 * Pickup di jalan menunjukkan apakah pengepul belum datang, sedang di gang, atau sudah lewat.
 */
export function Denah({ jumlah, rumah, status, latar = 'terang', bungkus, keterangan }: {
  jumlah: number; rumah: RumahDenah[]; status: StatusKunjungan; latar?: 'terang' | 'gelap'; keterangan: string;
  bungkus?: (r: RumahDenah, isi: ReactNode) => ReactNode;
}) {
  const peta = new Map(rumah.map((r) => [r.no, r]));
  const kolom = Math.ceil(jumlah / 2);
  const gelap = latar === 'gelap';
  const warna = WARNA[latar];

  const petak = (no: number, atas: boolean) => {
    if (no > jumlah) return <div key={no} />;
    const r = peta.get(no);
    const rupa = r ? warna[r.status] : warna.kosong;
    const tulisan = !r ? (gelap ? 'text-white/65' : 'text-[#7c9186]') : r.status === 'selesai' && !gelap ? 'text-white' : r.status === 'terdaftar' && gelap ? 'text-white' : 'text-tinta';
    const karung = r?.status === 'menandai' ? Math.min(r.kantong ?? 1, 3) : 0;
    const isi = (
      <span className={`relative flex h-full w-full ${atas ? 'flex-col' : 'flex-col-reverse'}`}>
        <span className={`relative block aspect-[46/42] w-full overflow-hidden rounded-[5px] ${r?.saya ? 'outline-[3px] outline-offset-2 outline-kuning outline-solid' : ''}`}>
          <Atap warna={rupa} />
          <span className={`angka absolute inset-0 grid place-items-center pt-[3px] text-[17px] ${tulisan}`}>
            {r?.status === 'selesai' ? <Check weight="bold" size={17} className="-mt-[3px]" /> : no}
          </span>
        </span>
        <span className="flex h-[16px] items-center justify-center gap-[3px]" aria-hidden="true">
          {Array.from({ length: karung }, (_, i) => <i key={i} className="animasi-timbul block h-[9px] w-[8px] rounded-[3px_3px_2px_2px] bg-kuning" style={{ animationDelay: `${i * 70}ms` }} />)}
        </span>
      </span>
    );
    return <div key={no} className="min-w-[34px]">{r && bungkus ? bungkus(r, isi) : isi}</div>;
  };
  const baris = (mulai: number) => Array.from({ length: kolom }, (_, i) => mulai + i * 2);

  return (
    <div role="group" aria-label={keterangan} tabIndex={kolom > 7 && !bungkus ? 0 : undefined} className="-mx-1 overflow-x-auto px-1 py-1.5">
      <div style={{ minWidth: kolom * 39 }}>
        <div className="grid gap-[5px]" style={{ gridTemplateColumns: `repeat(${kolom}, minmax(0, 1fr))` }}>{baris(1).map((n) => petak(n, true))}</div>
        <div className={`aspal relative h-[42px] rounded-[6px] ${gelap ? 'bg-[#072c20]' : 'bg-[#dfe8e3]'}`} style={{ '--marka': gelap ? '#2b6650' : '#fff' } as React.CSSProperties}>
          <span className="absolute top-1/2 block w-[58px] -translate-y-[62%] transition-[left] duration-1000 ease-rem" style={{ left: letakPickup(status) }}>
            <Pickup badan={gelap ? '#ffffff' : '#0f5c42'} muatan={status === 'tiba' || status === 'selesai' ? (gelap ? '#7fe3a4' : '#1fb25a') : null} className="w-full" />
          </span>
        </div>
        <div className="grid gap-[5px]" style={{ gridTemplateColumns: `repeat(${kolom}, minmax(0, 1fr))` }}>{baris(2).map((n) => petak(n, false))}</div>
      </div>
    </div>
  );
}

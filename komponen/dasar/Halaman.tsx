import { CaretLeft, CaretRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import type { ReactNode } from 'react';

/** Judul halaman menjawab pertanyaan utama pembukanya. Keterangan hanya dipakai kalau judulnya belum cukup. */
export function KepalaHalaman({ judul, keterangan, kembali, children }: { judul: ReactNode; keterangan?: ReactNode; kembali?: { ke: string; nama: string }; children?: ReactNode }) {
  return (
    <header className="mb-6 lg:mb-8">
      {kembali && (
        <Link href={kembali.ke} className="-ml-2 mb-2 inline-flex min-h-11 items-center gap-1.5 rounded-full pr-4 pl-2 text-[15px] font-bold text-hutan hover:bg-embun">
          <CaretLeft weight="bold" size={18} />{kembali.nama}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-[clamp(30px,4.4vw,42px)]">{judul}</h1>
          {keterangan && <p className="mt-2 max-w-[56ch] text-[17px] text-abu">{keterangan}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

/** Judul bagian dengan satu tautan atau tombol di kanannya. */
export function Bagian({ judul, aksi, children, className = '' }: { judul: string; aksi?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="mb-3 flex min-h-11 items-center justify-between gap-4"><h2 className="text-[21px]">{judul}</h2>{aksi}</div>
      {children}
    </section>
  );
}

export function TautanBagian({ ke, children }: { ke: string; children: ReactNode }) {
  return <Link href={ke} className="inline-flex min-h-11 items-center gap-1 text-[15px] font-bold whitespace-nowrap text-hutan hover:underline">{children}<CaretRight weight="bold" size={15} /></Link>;
}

/** Layar kosong selalu menjelaskan apa yang akan muncul di sini dan langkah berikutnya. */
export function Kosong({ ikon, judul, children }: { ikon: ReactNode; judul: string; children?: ReactNode }) {
  return (
    <div className="rounded-besar bg-white px-6 py-14 text-center">
      <span className="mx-auto mb-5 grid size-16 place-items-center rounded-sedang bg-embun text-hutan">{ikon}</span>
      <h2 className="text-[23px]">{judul}</h2>
      {children && <div className="mx-auto mt-2 max-w-[44ch] text-abu">{children}</div>}
    </div>
  );
}

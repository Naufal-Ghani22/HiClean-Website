import { CaretLeft } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function KepalaHalaman({ judul, keterangan, kembali, children }: { judul: ReactNode; keterangan?: ReactNode; kembali?: { ke: string; nama: string }; children?: ReactNode }) {
  return (
    <header className="mb-7 lg:mb-9">
      {kembali && <Link href={kembali.ke} className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1 rounded-[12px] pr-3 pl-1 font-bold text-hutan hover:bg-embun"><CaretLeft weight="bold" size={20} /> {kembali.nama}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-hutan uppercase">ECOVA Operasional</p>
          <h1 className="mt-1 font-sans text-[clamp(28px,3.6vw,38px)] font-semibold tracking-tight text-tinta">{judul}</h1>
          {keterangan && <p className="mt-1.5 max-w-[60ch] text-[15px] text-abu">{keterangan}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

/** Layar kosong selalu menjelaskan apa yang akan muncul di sini dan langkah berikutnya. */
export function Kosong({ ikon, judul, children }: { ikon: ReactNode; judul: string; children?: ReactNode }) {
  return (
    <div className="rounded-[16px] border border-garis bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <span className="mx-auto mb-5 grid size-14 place-items-center rounded-[14px] bg-[#eef8f2] text-hutan">{ikon}</span>
      <h2 className="font-sans text-[20px] font-semibold text-tinta">{judul}</h2>
      {children && <div className="mx-auto mt-2 max-w-[44ch] text-[14px] text-abu">{children}</div>}
    </div>
  );
}

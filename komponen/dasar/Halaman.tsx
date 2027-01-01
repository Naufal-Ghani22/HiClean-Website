import { CaretLeft } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function KepalaHalaman({ judul, keterangan, kembali, children }: { judul: ReactNode; keterangan?: ReactNode; kembali?: { ke: string; nama: string }; children?: ReactNode }) {
  return (
    <header className="mb-7 lg:mb-9">
      {kembali && <Link href={kembali.ke} className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1 rounded-[12px] pr-3 pl-1 font-bold text-hutan hover:bg-embun"><CaretLeft weight="bold" size={20} /> {kembali.nama}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="text-[clamp(31px,4.6vw,46px)]">{judul}</h1>
          {keterangan && <p className="mt-2 max-w-[60ch] text-[17px] text-abu">{keterangan}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

/** Layar kosong selalu menjelaskan apa yang akan muncul di sini dan langkah berikutnya. */
export function Kosong({ ikon, judul, children }: { ikon: ReactNode; judul: string; children?: ReactNode }) {
  return (
    <div className="rounded-besar bg-white px-6 py-12 text-center">
      <span className="mx-auto mb-5 grid size-16 place-items-center rounded-[20px] bg-embun text-hutan">{ikon}</span>
      <h2 className="text-[23px]">{judul}</h2>
      {children && <div className="mx-auto mt-2 max-w-[44ch] text-abu">{children}</div>}
    </div>
  );
}

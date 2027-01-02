import type { CSSProperties } from 'react';
import { rupiah } from '@/lib/angka';

/** Angka yang digitnya bergulir saat nilainya berubah, seperti penunjuk timbangan. */
export function Gulung({ teks }: { teks: string }) {
  const huruf = [...teks];
  return (
    <>
      <span className="sr-only">{teks}</span>
      <span aria-hidden="true" className="gulung">
        {huruf.map((h, i) => (/\d/.test(h) ? <i key={huruf.length - i} data-d="" style={{ '--d': h } as CSSProperties} /> : <i key={huruf.length - i} data-t={h} />))}
      </span>
    </>
  );
}
export const GulungRupiah = ({ nilai }: { nilai: number }) => <Gulung teks={rupiah(nilai)} />;

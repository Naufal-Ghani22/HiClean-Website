'use client';
import { X } from '@phosphor-icons/react';
import { useEffect, useRef, type ReactNode } from 'react';

/** Dialog bawaan peramban: fokus terkunci di dalam dan tombol Esc berfungsi tanpa kode tambahan. */
export function Lembar({ buka, tutup, judul, children }: { buka: boolean; tutup: () => void; judul: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (buka && !d.open) d.showModal();
    if (!buka && d.open) d.close();
  }, [buka]);
  return (
    <dialog ref={ref} className="lembar" aria-label={judul} onClose={tutup} onClick={(e) => e.target === ref.current && tutup()}>
      <div className="p-6 pb-[max(24px,env(safe-area-inset-bottom))] sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="pt-1.5 text-[26px]">{judul}</h2>
          <button type="button" onClick={tutup} aria-label="Tutup" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full bg-latar text-tinta hover:bg-embun"><X weight="bold" size={20} /></button>
        </div>
        {buka && children}
      </div>
    </dialog>
  );
}

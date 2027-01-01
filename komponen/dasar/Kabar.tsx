'use client';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

interface Isi { id: number; pesan: string; baik: boolean }
const Konteks = createContext<(pesan: string, baik?: boolean) => void>(() => {});
export const useKabar = () => useContext(Konteks);

/** Pesan singkat setelah sebuah aksi. Dibacakan pembaca layar lewat aria-live. */
export function PenampungKabar({ children }: { children: ReactNode }) {
  const [isi, setIsi] = useState<Isi | null>(null);
  const kabari = useCallback((pesan: string, baik = true) => setIsi({ id: Date.now(), pesan, baik }), []);
  useEffect(() => {
    if (!isi) return;
    const t = setTimeout(() => setIsi(null), isi.baik ? 3200 : 6000);
    return () => clearTimeout(t);
  }, [isi]);
  return (
    <Konteks value={kabari}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-[calc(96px+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-8">
        {isi && (
          <p key={isi.id} className={`animasi-timbul pointer-events-auto flex items-center gap-2.5 rounded-sedang px-5 py-3.5 font-semibold shadow-[0_12px_32px_rgb(10_30_22/0.28)] ${isi.baik ? 'bg-tinta text-white' : 'bg-bata text-white'}`}>
            {isi.baik ? <CheckCircle weight="fill" size={22} className="shrink-0 text-pucuk" /> : <WarningCircle weight="fill" size={22} className="shrink-0" />}
            {isi.pesan}
          </p>
        )}
      </div>
    </Konteks>
  );
}

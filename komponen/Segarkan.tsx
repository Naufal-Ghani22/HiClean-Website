'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Menyegarkan data selama layar terbuka, supaya "Ada barang" dari warga muncul di daftar pengepul
 * tanpa dimuat ulang. Berhenti saat tab tidak terlihat atau ada lembar isian yang terbuka.
 */
export function Segarkan({ detik = 12 }: { detik?: number }) {
  const router = useRouter();
  useEffect(() => {
    const segarkan = () => {
      if (document.visibilityState === 'visible' && !document.querySelector('dialog[open]')) router.refresh();
    };
    const t = setInterval(segarkan, detik * 1000);
    document.addEventListener('visibilitychange', segarkan);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', segarkan); };
  }, [router, detik]);
  return null;
}

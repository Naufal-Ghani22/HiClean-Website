'use client';
import { useEffect } from 'react';

/** Menerapkan preferensi ukuran huruf dan tema secara global di seluruh halaman dashboard. */
export function TerapkanPreferensi() {
  useEffect(() => {
    try {
      const u = window.localStorage.getItem('ecova_ukuran_huruf');
      const t = window.localStorage.getItem('ecova_tema');

      document.body.classList.remove('ukuran-kecil', 'ukuran-sedang', 'ukuran-besar', 'kemasan-ringkas', 'kemasan-lega');
      if (u === 'kecil' || u === 'sedang' || u === 'besar') {
        document.body.classList.add(`ukuran-${u}`);
      }

      document.body.classList.toggle('tema-gelap', t === 'gelap');
    } catch {
      // ignore storage errors
    }
  }, []);

  return null;
}

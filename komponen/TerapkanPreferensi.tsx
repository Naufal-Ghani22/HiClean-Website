'use client';
import { useEffect } from 'react';

export const KUNCI_HURUF = 'ecova_huruf';

/** Ukuran tulisan disimpan di perangkat ini, lalu dipasang lagi setiap aplikasi dibuka. */
export function TerapkanPreferensi() {
  useEffect(() => {
    try { document.documentElement.classList.toggle('huruf-besar', localStorage.getItem(KUNCI_HURUF) === 'besar'); } catch { /* penyimpanan dimatikan */ }
  }, []);
  return null;
}

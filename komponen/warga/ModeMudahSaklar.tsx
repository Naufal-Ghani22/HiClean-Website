'use client';
import { TextAa } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';

export function ModeMudahSaklar() {
  const [aktif, setAktif] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('ecova_mode_mudah') === '1';
      setAktif(saved);
      document.body.classList.toggle('mode-mudah', saved);
    } catch {
      // ignore
    }
  }, []);

  function toggle() {
    const baru = !aktif;
    setAktif(baru);
    document.body.classList.toggle('mode-mudah', baru);
    try {
      window.localStorage.setItem('ecova_mode_mudah', baru ? '1' : '0');
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={aktif}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-bold transition-colors ${
        aktif
          ? 'border-[#168f4d] bg-[#168f4d] text-white'
          : 'border-[#e2e8f0] bg-white text-tinta hover:bg-[#f4f6fa]'
      }`}
    >
      <TextAa weight="bold" size={16} />
      <span>Mode Mudah: {aktif ? 'Aktif' : 'Standar'}</span>
    </button>
  );
}

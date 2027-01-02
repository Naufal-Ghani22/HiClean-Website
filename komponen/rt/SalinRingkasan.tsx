'use client';
import { CheckCircle, Copy } from '@phosphor-icons/react';
import { useState } from 'react';
import { tombol } from '../dasar/gaya';

/** Teks siap tempel ke grup warga. Semua angkanya dijumlahkan dari nota. */
export function SalinRingkasan({ teks }: { teks: string }) {
  const [disalin, setDisalin] = useState(false);
  const salin = async () => {
    await navigator.clipboard.writeText(teks);
    setDisalin(true);
    setTimeout(() => setDisalin(false), 2600);
  };
  return <button type="button" onClick={salin} className={tombol('lembut', 'sedang')}>{disalin ? <CheckCircle weight="fill" size={20} /> : <Copy weight="fill" size={20} />}{disalin ? 'Tersalin' : 'Salin untuk grup WA'}</button>;
}

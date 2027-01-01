'use client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { tiba } from '@/lib/aksi/pengepul';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';

export function TombolTiba({ id, gang }: { id: string; gang: string }) {
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const router = useRouter();
  return (
    <button type="button" disabled={jalan} className={tombol('utama', 'besar', 'w-full')}
      onClick={() => mulai(async () => {
        const h = await tiba(id);
        if (h.pesan) kabari(h.pesan, h.ok);
        if (h.ok) router.push(`/pengepul/gang/${id}`);
      })}>{jalan ? 'Mencatat' : `Tiba di ${gang}`}</button>
  );
}

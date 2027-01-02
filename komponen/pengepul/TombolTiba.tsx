'use client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { tiba } from '@/lib/aksi/pengepul';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';

/** Lokasi hanya dipakai untuk menghitung jarak ke titik gang. Kalau ditolak atau lama, jam tiba tetap tercatat. */
const lokasiSekarang = () => new Promise<{ lat: number; lng: number } | undefined>((ya) => {
  if (!navigator.geolocation) return ya(undefined);
  navigator.geolocation.getCurrentPosition((p) => ya({ lat: p.coords.latitude, lng: p.coords.longitude }), () => ya(undefined), { enableHighAccuracy: true, timeout: 5000, maximumAge: 30_000 });
});

export function TombolTiba({ id, gang, pakaiLokasi, rupa = 'utama' }: { id: string; gang: string; pakaiLokasi: boolean; rupa?: 'utama' | 'aksi' }) {
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const router = useRouter();
  const catat = () => mulai(async () => {
    const h = await tiba(id, pakaiLokasi ? await lokasiSekarang() : undefined);
    if (h.pesan) kabari(h.pesan, h.ok);
    if (h.ok) router.push(`/pengepul/gang/${id}`);
  });
  return <button type="button" disabled={jalan} onClick={catat} className={tombol(rupa, 'besar', 'w-full')}>{jalan ? 'Mencatat kedatangan' : `Tiba di ${gang}`}</button>;
}

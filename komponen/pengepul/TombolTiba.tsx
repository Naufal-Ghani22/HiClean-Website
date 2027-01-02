'use client';
import { MapPin } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { tiba } from '@/lib/aksi/pengepul';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';

export function TombolTiba({ id, gang }: { id: string; gang: string }) {
  const [jalan, mulai] = useTransition();
  const [statusLokasi, setStatusLokasi] = useState<'siap' | 'mencari' | 'tercatat'>('siap');
  const kabari = useKabar();
  const router = useRouter();

  function catatKedatangan() {
    setStatusLokasi('mencari');
    mulai(async () => {
      let koordinat: { lat?: number; lng?: number } | undefined;
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              koordinat = { lat: pos.coords.latitude, lng: pos.coords.longitude };
              setStatusLokasi('tercatat');
              resolve();
            },
            () => resolve(),
            { enableHighAccuracy: false, timeout: 1500 },
          );
        });
      }
      const h = await tiba(id, koordinat);
      if (h.pesan) kabari(h.pesan, h.ok);
      if (h.ok) router.push(`/pengepul/gang/${id}`);
    });
  }

  return (
    <div className="grid gap-1.5">
      <button
        type="button"
        disabled={jalan}
        className={tombol('utama', 'besar', 'w-full')}
        onClick={catatKedatangan}
      >
        {jalan ? 'Memverifikasi & mencatat...' : `Konfirmasi Tiba di ${gang}`}
      </button>
      <p className="inline-flex items-center gap-1.5 text-[11px] text-abu">
        <MapPin size={13} className="text-hutan" />
        <span>
          {statusLokasi === 'tercatat'
            ? 'Koordinat lokasi terverifikasi bersama waktu server'
            : 'Waktu tiba & verifikasi lokasi dicatat otomatis saat ditekan'}
        </span>
      </p>
    </div>
  );
}

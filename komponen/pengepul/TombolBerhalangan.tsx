'use client';
import { useState, useTransition } from 'react';
import { berhalangan } from '@/lib/aksi/pengepul';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

export function TombolBerhalangan({ id, ya, hari }: { id: string[]; ya: boolean; hari: string }) {
  const [buka, setBuka] = useState(false);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const kirim = () => mulai(async () => {
    for (const k of id) {
      const h = await berhalangan(k, ya);
      if (!h.ok) return kabari(h.pesan, false);
    }
    setBuka(false);
    kabari(ya ? 'Pengelola RT sudah diberi tahu' : 'Kamu kembali bertugas');
  });
  if (!ya) return <button type="button" disabled={jalan} onClick={kirim} className={tombol('utama', 'sedang', 'mt-4 w-full')}>Saya jadi bisa berangkat</button>;
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className="mt-4 min-h-[46px] w-full rounded-[13px] bg-white font-bold text-hutan hover:bg-white/60">Saya berhalangan</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Beri tahu pengelola RT?">
        <p className="text-[17px] text-abu">Rute {hari} ditandai perlu pengganti. Warga melihat bahwa kamu berhalangan sampai penggantinya ditunjuk.</p>
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          <button type="button" onClick={() => setBuka(false)} className={tombol('lembut')}>Tidak jadi</button>
          <button type="button" disabled={jalan} onClick={kirim} className={tombol('utama')}>{jalan ? 'Mengirim' : 'Ya, beri tahu'}</button>
        </div>
      </Lembar>
    </>
  );
}

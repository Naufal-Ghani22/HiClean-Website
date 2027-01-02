'use client';
import { useState, useTransition } from 'react';
import { terimaSedekah } from '@/lib/aksi/rt';
import { rupiah } from '@/lib/angka';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

/** Uang sedekah baru masuk saldo setelah pengelola memegang uangnya. */
function Terima({ id, warga }: { id: string; warga: string }) {
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  return <button type="button" disabled={jalan} aria-label={`Terima uang dari ${warga}`} onClick={() => mulai(async () => { const h = await terimaSedekah(id); if (h.pesan) kabari(h.pesan, h.ok); })} className={tombol('lembut', 'sedang')}>{jalan ? 'Mencatat' : 'Sudah kuterima'}</button>;
}

export function KasMasuk({ daftar }: { daftar: { id: string; jumlah: number; warga: string; gang: string; no_rumah: number | null }[] }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={tombol('lembut', 'sedang')}>Lihat</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Uang untuk kas gang">
        <p className="-mt-2 mb-3 text-abu">Uangnya dititipkan lewat pengepul. Tandai setelah kamu pegang.</p>
        <ul className="divide-y divide-garis">
          {daftar.map((c) => (
            <li key={c.id} className="flex items-center gap-4 py-3.5">
              <span className="min-w-0 flex-1"><b className="angka block pt-1 text-[21px]">{rupiah(c.jumlah)}</b><span className="text-abu">{c.warga}, {c.gang} No. {c.no_rumah}</span></span>
              <Terima id={c.id} warga={c.warga} />
            </li>
          ))}
        </ul>
      </Lembar>
    </>
  );
}

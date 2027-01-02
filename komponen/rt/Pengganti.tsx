'use client';
import { useState, useTransition } from 'react';
import { tunjukPengganti } from '@/lib/aksi/rt';
import { hariTanggal } from '@/lib/waktu';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

export function Pengganti({ kunjungan, idLama, petugas, rupa = 'aksi' }: {
  kunjungan: { id: string; gang: string; tanggal: string }[]; idLama: string; petugas: { id: string; nama: string }[]; rupa?: 'aksi' | 'lembut';
}) {
  const [buka, setBuka] = useState(false);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const pilihan = petugas.filter((x) => x.id !== idLama);
  const tunjuk = (b: { id: string; nama: string }) => mulai(async () => {
    for (const k of kunjungan) {
      const h = await tunjukPengganti(k.id, b.id);
      if (!h.ok) return kabari(h.pesan, false);
    }
    setBuka(false);
    kabari(`${b.nama} bertugas, warga sudah bisa melihatnya`);
  });
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={tombol(rupa, rupa === 'aksi' ? 'besar' : 'sedang', rupa === 'aksi' ? 'w-full sm:w-auto' : '')}>{rupa === 'aksi' ? 'Pilih pengganti' : 'Ganti'}</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Siapa yang menggantikan?">
        <div className="text-tinta">
          <p className="-mt-2 mb-5 text-abu">Hanya untuk {hariTanggal(kunjungan[0]!.tanggal)}, {kunjungan.map((k) => k.gang).join(' dan ')}. Jadwal tetap dan harganya tidak berubah.</p>
          {pilihan.length ? (
            <ul className="grid gap-2">{pilihan.map((b) => <li key={b.id}><button type="button" disabled={jalan} onClick={() => tunjuk(b)} className="flex min-h-16 w-full items-center justify-between rounded-sedang bg-latar px-5 text-left text-[17px] font-bold transition-[background-color,transform] duration-150 hover:bg-embun active:scale-[0.985] disabled:opacity-60">{b.nama}<span className="text-hutan">Tunjuk</span></button></li>)}</ul>
          ) : <p className="rounded-sedang bg-kuning-muda p-5">Belum ada pengepul lain. Daftarkan dulu di halaman Petugas.</p>}
        </div>
      </Lembar>
    </>
  );
}

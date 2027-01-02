'use client';
import { CheckCircle } from '@phosphor-icons/react';
import { useTransition, type ReactNode } from 'react';
import type { Hasil } from '@/lib/aksi/hasil';
import { batalSedekah, sedekahkan, setujuiNota } from '@/lib/aksi/warga';
import { rupiah } from '@/lib/angka';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';

/** Langkah terakhir warga: mencocokkan nota, lalu boleh menyisihkan sebagian untuk kas gang. */
export function CocokkanNota({ id, total, disetujui, sedekah, gang, lapor }: {
  id: string; total: number; disetujui: boolean; sedekah: { jumlah: number; diterima: boolean } | null; gang: string; lapor: ReactNode;
}) {
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const kirim = (aksi: () => Promise<Hasil>) => mulai(async () => { const h = await aksi(); if (h.pesan) kabari(h.pesan, h.ok); });
  const separuh = Math.round(total / 2 / 500) * 500;
  const pilihan = [...new Set([separuh, total])].filter((n) => n >= 500 && n <= total);

  if (!disetujui) {
    return (
      <section>
        <h2 className="text-[25px]">Cocok dengan yang kamu terima?</h2>
        <p className="mt-2 max-w-[42ch] text-abu">Bandingkan berat dan uangnya.</p>
        <div className="mt-5 grid gap-2.5 sm:max-w-[420px]">
          <button type="button" disabled={jalan} onClick={() => kirim(() => setujuiNota(id))} className={tombol('utama')}>{jalan ? 'Menyimpan' : 'Ya, cocok'}</button>
          {lapor}
        </div>
      </section>
    );
  }
  return (
    <section className="grid gap-5">
      <p className="flex items-center gap-2.5 text-[17px] font-bold text-hutan"><CheckCircle weight="fill" size={26} /> Sudah kamu cocokkan</p>
      {sedekah ? (
        <div className="rounded-besar bg-embun p-6">
          <h2 className="text-[21px]">{rupiah(sedekah.jumlah)} untuk kas {gang}</h2>
          <p className="mt-1.5 text-abu">{sedekah.diterima ? 'Uangnya sudah diterima pengelola dan masuk kas.' : 'Serahkan uangnya ke pengelola. Setelah diterima, jumlahnya masuk kas.'}</p>
          {!sedekah.diterima && <button type="button" disabled={jalan} onClick={() => kirim(() => batalSedekah(id))} className={tombol('polos', 'sedang', 'mt-3 -ml-5')}>Batalkan</button>}
        </div>
      ) : pilihan.length > 0 && (
        <div className="rounded-besar bg-white p-6">
          <h2 className="text-[21px]">Sisihkan untuk kas {gang}?</h2>
          <p className="mt-1.5 max-w-[42ch] text-abu">Dipakai untuk keperluan gang. Pemakaiannya bisa kamu lihat di menu Gang.</p>
          <div className="mt-4 flex flex-wrap gap-2.5">{pilihan.map((n) => <button key={n} type="button" disabled={jalan} onClick={() => kirim(() => sedekahkan(id, n))} className={tombol('lembut', 'sedang')}>{rupiah(n)}</button>)}</div>
        </div>
      )}
    </section>
  );
}

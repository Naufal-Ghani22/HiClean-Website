'use client';
import { Plus } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState, useTransition } from 'react';
import { catatRumah, selesaiGang } from '@/lib/aksi/pengepul';
import { tombol } from '../dasar/gaya';
import { Isian, PesanGagal, TombolKirim } from '../dasar/Isian';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

export function SelesaiGang({ id, sisa, gang }: { id: string; sisa: number; gang: string }) {
  const [buka, setBuka] = useState(false);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const router = useRouter();
  const kirim = () => mulai(async () => {
    const h = await selesaiGang(id);
    if (h.pesan) kabari(h.ok ? `${gang} selesai` : h.pesan, h.ok);
    if (h.ok) router.push('/pengepul');
  });
  return (
    <>
      <button type="button" disabled={jalan} onClick={() => setBuka(true)} className={tombol(sisa ? 'lembut' : 'utama', 'besar', 'w-full')}>Selesai di {gang}</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul={sisa ? `Masih ada ${sisa} rumah yang menandai` : `Tutup ${gang}?`}>
        <p className="text-[17px] text-abu">{sisa ? 'Kalau ditutup sekarang, rumah itu tercatat belum menyerahkan barang minggu ini.' : 'Setelah ditutup, nota di gang ini tidak bisa diubah lagi.'}</p>
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          <button type="button" onClick={() => setBuka(false)} className={tombol(sisa ? 'utama' : 'lembut')}>Belum</button>
          <button type="button" disabled={jalan} onClick={kirim} className={tombol(sisa ? 'lembut' : 'utama')}>{jalan ? 'Menutup' : 'Tutup gang ini'}</button>
        </div>
      </Lembar>
    </>
  );
}

export function TambahRumah({ kunjungan, maks }: { kunjungan: string; maks: number }) {
  const [buka, setBuka] = useState(false);
  const [hasil, kirim] = useActionState(catatRumah, null);
  const router = useRouter();
  useEffect(() => { if (hasil?.ok && hasil.id) router.push(`/pengepul/gang/${kunjungan}/timbang/${hasil.id}`); }, [hasil, kunjungan, router]);
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className="flex min-h-12 w-full items-center gap-3.5 font-bold text-hutan"><span className="grid size-12 place-items-center rounded-[14px] bg-embun"><Plus weight="bold" size={20} /></span>Catat rumah tanpa akun</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Rumah tanpa akun">
        <form action={kirim} className="grid gap-4">
          <p className="text-abu">Untuk warga yang tidak memakai aplikasi. Kalau nanti mendaftar, notanya ikut masuk ke akunnya.</p>
          <input type="hidden" name="kunjungan" value={kunjungan} />
          <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
            <Isian label="Nomor rumah" name="no_rumah" type="number" inputMode="numeric" min={1} max={maks} hasil={hasil} required />
            <Isian label="Nama panggilan" name="nama" placeholder="Bu Warsi" hasil={hasil} required />
          </div>
          <PesanGagal hasil={hasil} kolom={['no_rumah', 'nama']} />
          <TombolKirim>Lanjut menimbang</TombolKirim>
        </form>
      </Lembar>
    </>
  );
}

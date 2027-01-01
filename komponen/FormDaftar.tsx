'use client';
import { CheckCircle } from '@phosphor-icons/react';
import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { cekKode, daftarWarga, type InfoGang } from '@/lib/aksi/masuk';
import { jamIndo, NAMA_HARI } from '@/lib/waktu';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';
import { GambaranGang } from './GambaranGang';
import { PanelPublik } from './PanelPublik';

const jadwal = (g: InfoGang) => (g.hari ? `Setiap ${NAMA_HARI[g.hari]}, ${jamIndo(g.jam!)}` : 'Jadwalnya sedang disiapkan');

/** Plang di sisi kanan berganti begitu kode gangnya dikenali, jadi warga tahu gangnya benar sebelum mendaftar. */
export function FormDaftar({ kodeAwal, gangAwal }: { kodeAwal: string; gangAwal: InfoGang | null }) {
  const [hasil, kirim] = useActionState(daftarWarga, null);
  const [isi, setIsi] = useState({ kode: kodeAwal, nama: '', no_rumah: '', nama_akun: '' });
  const [gang, setGang] = useState(gangAwal);
  const ubah = (k: keyof typeof isi) => ({ value: isi[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setIsi((s) => ({ ...s, [k]: k === 'kode' ? e.target.value.toUpperCase() : e.target.value })) });

  useEffect(() => {
    if (isi.kode === kodeAwal) return;
    let batal = false;
    const t = setTimeout(async () => { const g = isi.kode.trim().length >= 6 ? await cekKode(isi.kode) : null; if (!batal) setGang(g); }, 350);
    return () => { batal = true; clearTimeout(t); };
  }, [isi.kode, kodeAwal]);

  return (
    <PanelPublik judul="Daftarkan rumahmu" keterangan="Satu akun untuk satu rumah. Kode gangnya ada di poster mulut gang atau grup WA RT."
      sisi={<GambaranGang nama={gang?.nama ?? 'Nama gangmu'} utama={gang ? jadwal(gang) : 'Isi kode gang untuk melihat hari jemputnya'} rinci={gang ? `${gang.pengepul ? `${gang.pengepul} yang datang` : 'Pengepulnya segera ditunjuk'} | ${gang.wilayah}` : undefined} />}>
      <form action={kirim} className="grid gap-4">
        <Isian label="Kode gang" name="kode" autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="MELATI7K2P" hasil={hasil} required {...ubah('kode')} />
        {gang && <p className="-mt-1 flex items-start gap-2.5 rounded-sedang bg-embun px-4 py-3 lg:hidden"><CheckCircle weight="fill" size={22} className="mt-0.5 shrink-0 text-daun" /><span><b>{gang.nama}</b>, {gang.wilayah}<br />{jadwal(gang)}</span></p>}
        <div className="grid grid-cols-[1.7fr_1fr] gap-3">
          <Isian label="Nama panggilan" name="nama" autoComplete="nickname" placeholder="Mbak Sari" hasil={hasil} required {...ubah('nama')} />
          <Isian label="Nomor rumah" name="no_rumah" type="number" inputMode="numeric" min={1} max={60} placeholder="7" hasil={hasil} required {...ubah('no_rumah')} />
        </div>
        <Isian label="Nama akun" name="nama_akun" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="sari.melati" bantu="Dipakai untuk masuk" hasil={hasil} required {...ubah('nama_akun')} />
        <Isian label="Kata sandi" name="sandi" type="password" autoComplete="new-password" minLength={8} bantu="Minimal 8 karakter" hasil={hasil} required />
        <PesanGagal hasil={hasil} kolom={['kode', 'nama', 'no_rumah', 'nama_akun', 'sandi']} />
        <TombolKirim proses="Mendaftarkan">Daftar</TombolKirim>
      </form>
      <p className="mt-6 text-[17px]">Sudah punya akun? <Link href="/masuk" className="font-bold text-hutan underline underline-offset-4">Masuk</Link></p>
    </PanelPublik>
  );
}

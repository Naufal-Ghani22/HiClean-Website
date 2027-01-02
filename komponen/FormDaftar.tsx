'use client';
import { CheckCircle, Eye, EyeSlash } from '@phosphor-icons/react';
import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { cekKode, daftarWarga, type InfoGang } from '@/lib/aksi/masuk';
import { jamIndo, NAMA_HARI } from '@/lib/waktu';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';
import { GambaranGang } from './GambaranGang';
import { PanelPublik } from './PanelPublik';

const jadwal = (g: InfoGang) => (g.hari ? `Setiap ${NAMA_HARI[g.hari]}, ${jamIndo(g.jam!)}` : 'Jadwal sedang disiapkan');

/** Plang dan jadwal di sisi kiri berganti begitu kodenya dikenali. */
export function FormDaftar({ kodeAwal, rumahAwal, gangAwal }: { kodeAwal: string; rumahAwal: string; gangAwal: InfoGang | null }) {
  const [hasil, kirim] = useActionState(daftarWarga, null);
  const [isi, setIsi] = useState({ kode: kodeAwal, nama: '', no_rumah: rumahAwal, nama_akun: '' });
  const [gang, setGang] = useState(gangAwal);
  const [lihat, setLihat] = useState(false);
  const ubah = (k: keyof typeof isi) => ({
    value: isi[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setIsi((s) => ({ ...s, [k]: k === 'kode' ? e.target.value.toUpperCase() : e.target.value })),
  });

  useEffect(() => {
    if (isi.kode === kodeAwal) return;
    let batal = false;
    const t = setTimeout(async () => {
      const g = isi.kode.trim().length >= 6 ? await cekKode(isi.kode) : null;
      if (!batal) setGang(g);
    }, 350);
    return () => {
      batal = true;
      clearTimeout(t);
    };
  }, [isi.kode, kodeAwal]);

  return (
    <PanelPublik
      judul="Daftar warga"
      sisi={<GambaranGang nama={gang?.nama ?? 'Gang kamu'} utama={gang ? `${jadwal(gang)}.` : 'Kamu langsung tahu hari jemputnya.'} rinci={gang?.pengepul ? `Petugasnya ${gang.pengepul}, ${gang.wilayah}` : undefined} />}
    >
      <form action={kirim} className="grid gap-4">
        <Isian
          label="Kode gang"
          name="kode"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="MELATI7K2P"
          bantu="Ada di poster gang, stiker rumah, atau grup WA"
          hasil={hasil}
          required
          {...ubah('kode')}
        />
        {gang && (
          <p className="-mt-1 flex items-start gap-2.5 rounded-sedang bg-embun px-4 py-3 lg:hidden">
            <CheckCircle weight="fill" size={22} className="mt-0.5 shrink-0 text-daun" />
            <span>
              <b>{gang.nama}</b>, {gang.wilayah}
              <br />
              {jadwal(gang)}
            </span>
          </p>
        )}
        <div className="grid grid-cols-[1.6fr_1fr] gap-3">
          <Isian label="Nama panggilan" name="nama" autoComplete="name" placeholder="Bu Tatik" hasil={hasil} required {...ubah('nama')} />
          <Isian label="Nomor rumah" name="no_rumah" type="number" inputMode="numeric" min={1} max={60} placeholder="7" hasil={hasil} required {...ubah('no_rumah')} />
        </div>
        <Isian label="Nama akun" name="nama_akun" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="bu.tatik" bantu="Dipakai untuk masuk" hasil={hasil} required {...ubah('nama_akun')} />
        <div className="relative">
          <Isian label="Kata sandi" name="sandi" type={lihat ? 'text' : 'password'} autoComplete="new-password" minLength={8} bantu="Minimal 8 karakter" hasil={hasil} required />
          <button
            type="button"
            onClick={() => setLihat((v) => !v)}
            aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            className="absolute top-[31px] right-1 grid size-[52px] place-items-center rounded-sedang text-abu hover:text-tinta"
          >
            {lihat ? <EyeSlash weight="fill" size={20} /> : <Eye weight="fill" size={20} />}
          </button>
        </div>
        <PesanGagal hasil={hasil} kolom={['kode', 'nama', 'no_rumah', 'nama_akun', 'sandi']} />
        <TombolKirim proses="Mendaftarkan">Daftar</TombolKirim>
        <p className="text-[15px] text-abu">Dengan mendaftar kamu setuju dengan <Link href="/ketentuan" className="font-bold text-hutan hover:underline">ketentuan</Link> dan <Link href="/privasi" className="font-bold text-hutan hover:underline">cara kami menjaga datamu</Link>.</p>
      </form>
      <p className="mt-7 text-abu">Sudah punya akun? <Link href="/masuk" className="font-bold text-hutan hover:underline">Masuk</Link></p>
    </PanelPublik>
  );
}

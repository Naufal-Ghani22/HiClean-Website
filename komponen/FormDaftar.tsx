'use client';
import { CheckCircle, Eye, EyeSlash } from '@phosphor-icons/react';
import Image from 'next/image';
import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { cekKode, daftarWarga, type InfoGang } from '@/lib/aksi/masuk';
import { jamIndo, NAMA_HARI } from '@/lib/waktu';
import pusatKendali from '@/public/gambar/pusat-kendali.jpg';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';
import { PanelPublik } from './PanelPublik';

const jadwal = (g: InfoGang) => (g.hari ? `Setiap ${NAMA_HARI[g.hari]}, ${jamIndo(g.jam!)}` : 'Jadwal sedang disiapkan');

/** Formulir pendaftaran akun warga ECOVA dengan detail lengkap. */
export function FormDaftar({ kodeAwal, gangAwal }: { kodeAwal: string; gangAwal: InfoGang | null }) {
  const [hasil, kirim] = useActionState(daftarWarga, null);
  const [isi, setIsi] = useState({ kode: kodeAwal, nama: '', no_rumah: '', blok: '', whatsapp: '', nama_akun: '' });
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
      judul="Daftar akun warga"
      keterangan="Lengkapi data diri dan kode wilayah Anda untuk mulai menggunakan layanan penjemputan terjadwal."
      sisi={
        <div className="relative h-full w-full overflow-hidden">
          <Image
            src={pusatKendali}
            alt="Interior operasional ECOVA"
            fill
            unoptimized
            sizes="55vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071e15]/85 via-[#071e15]/25 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-end p-12 lg:p-14">
            <p className="text-[13px] font-semibold tracking-wide text-pucuk">
              {gang ? `${gang.nama} · ${gang.wilayah}` : 'Pendaftaran Penghuni'}
            </p>
            <p className="mt-2 max-w-[34ch] text-[22px] leading-snug font-semibold text-white">
              {gang ? jadwal(gang) : 'Satu akun terhubung langsung dengan jadwal penjemputan dan nota digital wilayah Anda.'}
            </p>
          </div>
        </div>
      }
    >
      <form action={kirim} className="grid gap-4">
        <Isian
          label="Kode wilayah"
          name="kode"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="MELATI7K2P"
          bantu="Tertera pada poster atau informasi dari pengelola wilayah"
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
          <Isian label="Nama lengkap" name="nama" autoComplete="name" placeholder="Budi Santoso" hasil={hasil} required {...ubah('nama')} />
          <Isian label="Nomor rumah" name="no_rumah" type="number" inputMode="numeric" min={1} max={60} placeholder="7" hasil={hasil} required {...ubah('no_rumah')} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Isian label="Blok / Jalan" name="blok" placeholder="Blok C / Jl. Melati" hasil={hasil} {...ubah('blok')} />
          <Isian label="Nomor WhatsApp" name="whatsapp" type="tel" placeholder="0812-xxxx-xxxx" hasil={hasil} {...ubah('whatsapp')} />
        </div>
        <Isian label="Nama akun" name="nama_akun" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="budi.santoso" bantu="Dipakai untuk masuk" hasil={hasil} required {...ubah('nama_akun')} />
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
        <TombolKirim proses="Mendaftarkan">Daftar Akun</TombolKirim>
        <p className="text-[13px] leading-relaxed text-abu">
          Dengan mendaftar, Anda menyetujui{' '}
          <Link href="/ketentuan" className="font-semibold text-hutan hover:text-rimba">Syarat &amp; Ketentuan</Link>{' '}
          serta{' '}
          <Link href="/privasi" className="font-semibold text-hutan hover:text-rimba">Kebijakan Privasi</Link>{' '}
          ECOVA.
        </p>
      </form>
      <p className="mt-6 border-t border-garis pt-5 text-[15px] text-abu">
        Sudah punya akun?{' '}
        <Link href="/masuk" className="font-semibold text-hutan transition-colors hover:text-rimba">
          Masuk
        </Link>
      </p>
    </PanelPublik>
  );
}

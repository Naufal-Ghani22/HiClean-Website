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

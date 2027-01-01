'use client';
import { CheckCircle, PaperPlaneTilt } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { ISIAN, tombol } from '../dasar/gaya';

type Segmen = 'kawasan' | 'pemda' | 'offtaker';

/** Formulir pengajuan demo dan kemitraan B2B/B2G Hi-Clean. */
export function FormMitra({ awalSegmen = 'kawasan' }: { awalSegmen?: Segmen }) {
  const [nama, setNama] = useState('');
  const [instansi, setInstansi] = useState('');
  const [segmen, setSegmen] = useState<Segmen>(awalSegmen);
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [catatan, setCatatan] = useState('');
  const [terkirim, setTerkirim] = useState(false);

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !instansi.trim() || !email.trim()) return;
    setTerkirim(true);
  };

  if (terkirim) {
    return (
      <div className="rounded-besar border border-daun/30 bg-embun p-8 text-tinta">
        <CheckCircle weight="fill" size={36} className="text-hutan" />
        <h3 className="mt-4 text-[26px]">Permintaan demo dicatat</h3>
        <p className="mt-2 text-[16px] leading-relaxed text-abu">
          Terima kasih, <b>{nama}</b> dari <b>{instansi}</b>. Tim kemitraan kami akan menghubungi Anda melalui <b>{email}</b> dalam 1×24 jam kerja untuk menjadwalkan sesi demo.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`mailto:halo@ecova.id?subject=${encodeURIComponent(`[Kemitraan ${segmen.toUpperCase()}] ${instansi}`)}&body=${encodeURIComponent(`Nama: ${nama}\nInstansi: ${instansi}\nWhatsApp: ${whatsapp}\n\n${catatan}`)}`}
            className={tombol('utama', 'sedang')}
          >
            Kirim Salinan via Email
          </a>
          <button
            type="button"
            onClick={() => {
              setTerkirim(false);
              setNama('');
              setInstansi('');
              setEmail('');
              setWhatsapp('');
              setCatatan('');
            }}
            className={tombol('polos', 'sedang')}
          >
            Ajukan permohonan lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={kirim} className="grid gap-5 rounded-besar border border-garis bg-white p-7 shadow-[0_20px_50px_-24px_rgb(18_36_29/0.12)] sm:p-9">
      <div>
        <h2 className="text-[26px]">Jadwalkan Demo &amp; Kemitraan</h2>
        <p className="mt-1 text-[15px] text-abu">Isi detail singkat instansi Anda. Kami siapkan sesi demo khusus sesuai skala wilayah.</p>

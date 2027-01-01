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
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[14px] font-bold">
          Nama lengkap
          <input required value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Budi Santoso" className={ISIAN} />
        </label>
        <label className="grid gap-1.5 text-[14px] font-bold">
          Instansi / Kawasan / DLH
          <input required value={instansi} onChange={(e) => setInstansi(e.target.value)} placeholder="Contoh: Pengelola Rungkut Asri" className={ISIAN} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[14px] font-bold">
          Segmen kemitraan
          <select value={segmen} onChange={(e) => setSegmen(e.target.value as Segmen)} className={ISIAN}>
            <option value="kawasan">Pengelola Kawasan / Properti (B2B)</option>
            <option value="pemda">Pemerintah Daerah / DLH / Kelurahan (B2G)</option>
            <option value="offtaker">Mitra Offtaker / Industri Daur Ulang</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-[14px] font-bold">
          Email kerja
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@instansi.id" className={ISIAN} />
        </label>
      </div>

      <label className="grid gap-1.5 text-[14px] font-bold">
        Nomor WhatsApp (opsional)
        <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="0812-xxxx-xxxx" className={ISIAN} />
      </label>

      <label className="grid gap-1.5 text-[14px] font-bold">
        Kebutuhan atau jumlah unit/RT perkiraan
        <textarea
          rows={3}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Ceritakan singkat wilayah atau target pengelolaan sampah yang ingin dicapai..."
          className={`${ISIAN} py-3`}
        />
      </label>

      <button type="submit" className={tombol('utama', 'besar', 'w-full')}>
        <PaperPlaneTilt weight="fill" size={20} /> Kirim Permintaan Demo
      </button>
    </form>
  );
}

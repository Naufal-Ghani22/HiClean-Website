'use client';
import { Check, CheckCircle, Microphone, Stop, WarningCircle, X } from '@phosphor-icons/react';
import { useRef, useState, useTransition } from 'react';
import { tandai } from '@/lib/aksi/warga';
import { useKabar } from '../dasar/Kabar';

const ANGKA_KATA: Record<string, number> = {
  satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
  enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
};

function ekstrakKantong(teks: string): number {
  const angkaMatch = teks.match(/\b(\d{1,2})\b/);
  if (angkaMatch) return Math.max(1, Math.min(20, Number(angkaMatch[1])));
  const rendah = teks.toLowerCase();
  for (const [kata, nilai] of Object.entries(ANGKA_KATA)) {
    if (rendah.includes(kata)) return nilai;
  }
  return 1;
}

interface SpeechRec {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
  onerror: (e: { error?: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

export function TekanBicara({ kunjunganId, bisa }: { kunjunganId: string; bisa: boolean }) {
  const [mendengar, setMendengar] = useState(false);
  const [transkripLive, setTranskripLive] = useState('');
  const [galatMic, setGalatMic] = useState<string | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<{ teks: string; kantong: number } | null>(null);
  const [tersimpan, setTersimpan] = useState<number | null>(null);
  const [jalan, mulai] = useTransition();
  const recRef = useRef<SpeechRec | null>(null);
  const teksRef = useRef('');
  const kabari = useKabar();

  if (!bisa) return null;

  function mulaiBicara() {
    if (mendengar || jalan) return;
    setTersimpan(null);
    setKonfirmasi(null);
    setGalatMic(null);
    setTranskripLive('');
    teksRef.current = '';

    const W = window as unknown as {
      SpeechRecognition?: new () => SpeechRec;
      webkitSpeechRecognition?: new () => SpeechRec;
    };

    const Rec = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Rec) {
      setGalatMic('Browser ini belum mendukung pengenalan suara langsung. Gunakan Chrome atau Edge.');
      return;
    }

    try {
      const rec = new Rec();
      rec.lang = 'id-ID';
      rec.continuous = true;
      rec.interimResults = true;
      recRef.current = rec;
      setMendengar(true);

      rec.onresult = (e) => {
        let gabungan = '';
        for (let i = 0; i < e.results.length; i++) {
          gabungan += e.results[i]?.[0]?.transcript ?? '';
        }
        const bersih = gabungan.trim();
        teksRef.current = bersih;
        setTranskripLive(bersih);
      };

      rec.onerror = (e) => {
        setMendengar(false);
        recRef.current = null;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          setGalatMic('Akses mikrofon ditolak. Izinkan mikrofon pada browser untuk memakai Voice Note.');
        } else if (e.error === 'no-speech') {
          setGalatMic('Suara belum terdengar. Coba tekan lagi dan ucapkan lebih jelas.');
        } else {
          setGalatMic('Pengenalan suara terputus. Pastikan koneksi & mikrofon aktif lalu coba lagi.');
        }
      };

      rec.onend = () => {
        setMendengar(false);
        recRef.current = null;
        const hasil = teksRef.current.trim();
        if (hasil) {
          setKonfirmasi({ teks: hasil, kantong: ekstrakKantong(hasil) });
        }
      };

      rec.start();
    } catch {
      setMendengar(false);
      setGalatMic('Tidak dapat memulai mikrofon pada browser ini.');
    }
  }

  function selesaiBicara() {
    try {
      recRef.current?.stop();
    } catch {
      setMendengar(false);
    }
  }

  function batalkanBicara() {
    teksRef.current = '';
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
    setMendengar(false);
    setTranskripLive('');
  }

  function simpanSuara() {
    if (!konfirmasi) return;
    const jumlah = konfirmasi.kantong;
    mulai(async () => {
      const h = await tandai({ kunjungan: kunjunganId, kantong: jumlah, jenis: [] });
      if (h.pesan) kabari(h.pesan, h.ok);
      if (h.ok) {
        setKonfirmasi(null);
        setTersimpan(jumlah);
      }
    });
  }

  return (
    <>
      {/* Inline Compact Trigger */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#e5e9f0] bg-[#fafcfd] px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src="/gambar/maskot-ecova.png"
            alt="Asisten ECOVA"
            className="size-10 shrink-0 rounded-full border border-[#e5e9f0] bg-white object-contain p-0.5"
          />
          <div>
            <p className="text-[13px] font-bold text-tinta">Asisten Suara ECOVA</p>
            <p className="text-[11px] text-abu">Tekan maskot lalu ucapkan langsung jumlah kantong Anda.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={mulaiBicara}
          disabled={mendengar || jalan}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e2e8f0] bg-white px-4 text-[12px] font-bold text-tinta shadow-2xs transition-colors hover:bg-[#f4f6fa]"
        >
          <Microphone weight="fill" size={14} className="text-[#168f4d]" />
          <span>{mendengar ? 'Mendengarkan...' : 'Bicara'}</span>
        </button>
      </div>

      {galatMic && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[12px] font-medium text-[#b91c1c]">
          <span className="flex items-center gap-2">
            <WarningCircle weight="fill" size={16} className="shrink-0" />
            <span>{galatMic}</span>
          </span>
          <button type="button" onClick={() => setGalatMic(null)} aria-label="Tutup pesan">
            <X weight="bold" size={13} />
          </button>
        </div>
      )}

      {konfirmasi && (
        <div className="mt-3 rounded-[14px] border border-[#bbf7d0] bg-[#eef8f2] p-4">
          <p className="text-[11px] font-bold text-[#168f4d] uppercase">Hasil Voice Note Anda</p>
          <p className="mt-1 text-[13px] text-tinta">
            Terdengar: &ldquo;<b>{konfirmasi.teks}</b>&rdquo; → Simpan <b>{konfirmasi.kantong} kantong</b>?
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={jalan}
              onClick={simpanSuara}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#168f4d] px-4 text-[12px] font-bold text-white hover:bg-rimba"
            >
              <Check weight="bold" size={13} />
              <span>{jalan ? 'Menyimpan...' : 'Ya, Simpan'}</span>
            </button>
            <button
              type="button"
              onClick={mulaiBicara}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-garis bg-white px-3 text-[12px] font-semibold text-tinta hover:bg-[#f4f6fa]"
            >
              <Microphone weight="bold" size={12} />
              <span>Ucapkan Ulang</span>
            </button>
            <button
              type="button"
              onClick={() => setKonfirmasi(null)}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-garis bg-white px-3 text-[12px] font-semibold text-abu hover:text-tinta"
            >
              <X weight="bold" size={12} />
              <span>Tutup</span>
            </button>
          </div>
        </div>
      )}

      {tersimpan !== null && (
        <div className="mt-3 flex items-center gap-2 rounded-[12px] border border-[#bbf7d0] bg-white px-3.5 py-2.5 text-[12px] font-semibold text-[#168f4d]">
          <CheckCircle weight="fill" size={16} />
          <span>Berhasil dicatat lewat suara: {tersimpan} kantong.</span>
        </div>
      )}

      {/* Floating HeyBob-style Circular Mascot Button */}
      <button
        type="button"
        onClick={mulaiBicara}
        disabled={mendengar || jalan}
        aria-label="Tekan & Bicara dengan Asisten ECOVA"
        className="tanpa-cetak fixed right-5 bottom-24 z-40 grid size-16 place-items-center rounded-full border border-[#e2e8f0] bg-white p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.18)] transition-transform hover:scale-105 lg:right-8 lg:bottom-8"
      >
        <img
          src="/gambar/maskot-ecova.png"
          alt="Maskot ECOVA"
          className="size-full rounded-full object-contain"
        />
        <span className="absolute -top-0.5 -right-0.5 grid size-6 place-items-center rounded-full border border-[#e2e8f0] bg-white text-tinta shadow-sm">
          <Microphone weight="fill" size={12} className="text-[#168f4d]" />
        </span>
      </button>

      {/* HeyBob-style "Mendengarkan" Live Speech Overlay */}
      {mendengar && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mendengarkan perintah suara"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f4f6fa]/92 p-6 text-center backdrop-blur-sm"
        >
          <p className="text-[16px] font-bold text-tinta">Mendengarkan</p>

          <div className="relative my-6 grid size-40 place-items-center rounded-full bg-[#168f4d]/10">
            <span className="absolute inset-2 animate-spin rounded-full border-[3px] border-transparent border-t-[#168f4d] border-r-[#168f4d]" />
            <div className="relative size-28 overflow-hidden rounded-full border-4 border-white bg-white p-2 shadow-lg">
              <img
                src="/gambar/maskot-ecova.png"
                alt="Asisten ECOVA mendengarkan"
                className="size-full object-contain"
              />
            </div>
          </div>

          <p className="text-[13px] text-abu">
            {transkripLive ? 'Suara terbaca:' : 'Silakan bicara sekarang (contoh: "Ada dua kantong")'}
          </p>
          <p className="mt-1.5 min-h-[28px] max-w-[34ch] text-[18px] font-bold text-tinta">
            {transkripLive ? `“${transkripLive}”` : '...'}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={selesaiBicara}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#168f4d] px-5 py-2.5 text-[13px] font-bold text-white shadow-sm hover:bg-rimba"
            >
              <Stop weight="fill" size={14} />
              <span>Selesai Bicara</span>
            </button>
            <button
              type="button"
              onClick={batalkanBicara}
              className="rounded-full border border-garis bg-white px-5 py-2.5 text-[13px] font-semibold text-abu hover:text-tinta"
            >
              Batalkan
            </button>
          </div>
        </div>
      )}
    </>
  );
}

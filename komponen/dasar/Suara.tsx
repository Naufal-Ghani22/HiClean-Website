'use client';
import { Microphone, Stop } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { useKabar } from './Kabar';

interface Pengenal {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void;
}
type Jendela = { SpeechRecognition?: new () => Pengenal; webkitSpeechRecognition?: new () => Pengenal };

/** Tombol bicara. Tidak muncul di peramban yang tidak punya pengenal suara, jadi tidak ada tombol yang diam. */
export function TombolSuara({ hasil, contoh, label = 'Ucapkan' }: { hasil: (teks: string) => void; contoh: string; label?: string }) {
  const [bisa, setBisa] = useState(false);
  const [dengar, setDengar] = useState(false);
  const [teks, setTeks] = useState('');
  const mesin = useRef<Pengenal | null>(null);
  const kabari = useKabar();
  useEffect(() => {
    const j = window as unknown as Jendela;
    setBisa(!!(j.SpeechRecognition ?? j.webkitSpeechRecognition));
    return () => mesin.current?.stop();
  }, []);
  if (!bisa) return null;

  const mulai = () => {
    const j = window as unknown as Jendela;
    const m = new (j.SpeechRecognition ?? j.webkitSpeechRecognition)!();
    let akhir = '';
    m.lang = 'id-ID'; m.interimResults = true; m.continuous = false;
    m.onresult = (e) => { akhir = Array.from(e.results, (r) => r[0]?.transcript ?? '').join(' ').trim(); setTeks(akhir); };
    m.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') kabari('Izinkan mikrofon di peramban dulu, lalu coba lagi.', false);
      else if (e.error !== 'aborted') kabari('Suaranya belum terdengar. Coba lagi atau isi dengan mengetuk.', false);
    };
    m.onend = () => { setDengar(false); mesin.current = null; if (akhir) hasil(akhir); };
    mesin.current = m;
    setTeks(''); setDengar(true);
    m.start();
  };
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => (dengar ? mesin.current?.stop() : mulai())} aria-pressed={dengar}
        className={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full px-5 font-bold transition-colors ${dengar ? 'bg-bata text-white' : 'bg-embun text-hutan hover:bg-[#d5e9dd]'}`}>
        {dengar ? <Stop weight="fill" size={18} /> : <Microphone weight="fill" size={20} />}{dengar ? 'Selesai' : label}
      </button>
      <p className="min-w-0 text-[15px] leading-snug text-abu" aria-live="polite">{dengar ? teks || 'Mendengarkan...' : teks ? `Terdengar: ${teks}` : contoh}</p>
    </div>
  );
}

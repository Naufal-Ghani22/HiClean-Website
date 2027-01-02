'use client';
import { CaretLeft, CheckCircle, Microphone, Plus, SpeakerHigh, X } from '@phosphor-icons/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { simpanNota } from '@/lib/aksi/pengepul';
import { bacaBerat, rupiah, subtotal } from '@/lib/angka';
import { KARTU, tombol } from '../dasar/gaya';
import { IkonBarang } from '../dasar/IkonBarang';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

interface Jenis { id: string; nama: string; ikon: string; perKg: number }

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string }; isFinal?: boolean }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function Timbangan({ kunjungan, warga, nama, noRumah, gang, kantong, harga, dugaan, lama, berikut }: {
  kunjungan: string; warga: string; nama: string; noRumah: number; gang: string; kantong: number | null; harga: Jenis[];
  dugaan: string[]; lama: { jenis_id: string; berat_kg: number }[]; berikut: { id: string; no: number; nama: string } | null;
}) {
  const awal = lama.length ? lama.map((l) => l.jenis_id) : dugaan.filter((d) => harga.some((h) => h.id === d));
  const [baris, setBaris] = useState<string[]>(awal.length ? awal : harga.slice(0, 1).map((h) => h.id));
  const [berat, setBerat] = useState<Record<string, string>>(Object.fromEntries(lama.map((l) => [l.jenis_id, String(l.berat_kg).replace('.', ',')])));
  const [tambah, setTambah] = useState(false);
  const [lunas, setLunas] = useState<number | null>(null);
  const [setujuWarga, setSetujuWarga] = useState(true);
  const [dengar, setDengar] = useState(false);
  const [teksSuara, setTeksSuara] = useState('');
  const [hitungMundur, setHitungMundur] = useState<number | null>(null);
  const [jalan, mulai] = useTransition();
  const recogRef = useRef<SpeechRecognitionLike | null>(null);
  const router = useRouter();
  const kabari = useKabar();
  const kembali = `/pengepul/gang/${kunjungan}`;

  function bacakanTeks(pesan: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(pesan);
    u.lang = 'id-ID';
    u.rate = 1;
    window.speechSynthesis.speak(u);
  }

  function terapkanSuara(kalimat: string) {
    const rendah = kalimat.toLowerCase();
    const pasangan = [...rendah.matchAll(/([a-z]+)\s+(\d+(?:[.,]\d+)?)/g)];
    if (!pasangan.length) return;
    const barisBaru = [...baris];
    const beratBaru = { ...berat };
    let cocok = 0;

    for (const m of pasangan) {
      const kata = m[1] ?? '';
      const angkaStr = (m[2] ?? '').replace('.', ',');
      const target = harga.find((h) => {
        const namaLower = h.nama.toLowerCase();
        return namaLower.includes(kata) || kata.includes(namaLower.split(' ')[0] ?? '');
      });
      if (target) {
        if (!barisBaru.includes(target.id)) barisBaru.push(target.id);
        beratBaru[target.id] = angkaStr;
        cocok += 1;
      }
    }

    if (cocok > 0) {
      setBaris(barisBaru);
      setBerat(beratBaru);
      const totalBaru = barisBaru.reduce((acc, id) => {
        const j = harga.find((h) => h.id === id);
        const kgVal = bacaBerat(beratBaru[id] ?? '');
        return acc + (j && kgVal ? subtotal(kgVal, j.perKg) : 0);
      }, 0);
      bacakanTeks(`Total sementara ${totalBaru} rupiah.`);
      kabari('Berat terisi dari suara dan total dibacakan.', true);
    }
  }

  function toggleSuaraTimbang() {
    if (dengar) {
      recogRef.current?.stop();
      setDengar(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      kabari('Browser ini belum mendukung pengenalan suara. Silakan ketik berat langsung.', false);
      return;
    }
    const rec = new Ctor();
    rec.lang = 'id-ID';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (ev) => {
      const last = ev.results[ev.results.length - 1];
      const transkrip = last?.[0]?.transcript ?? '';
      setTeksSuara(transkrip);
      if (last?.isFinal) terapkanSuara(transkrip);
    };
    rec.onerror = () => setDengar(false);
    rec.onend = () => setDengar(false);
    recogRef.current = rec;
    setDengar(true);
    setTeksSuara('Mendengarkan... sebut misalnya "Kardus 3,5"');
    rec.start();
  }

  useEffect(() => {
    if (lunas === null) return;
    bacakanTeks(`Nota disetujui warga. Serahkan ke ${nama}, total ${lunas} rupiah.`);
    if (!berikut) return;
    setHitungMundur(4);
    const iv = window.setInterval(() => {
      setHitungMundur((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(iv);
          router.push(`/pengepul/gang/${kunjungan}/timbang/${berikut.id}`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [lunas, berikut, kunjungan, nama, router]);

  const isi = baris.map((id) => {
    const j = harga.find((h) => h.id === id)!;
    const teks = berat[id] ?? '';
    const kg = bacaBerat(teks);
    return { j, teks, kg, salah: teks.trim() !== '' && kg === null, uang: kg ? subtotal(kg, j.perKg) : 0 };
  });
  const total = isi.reduce((a, b) => a + b.uang, 0);
  const siap = isi.some((b) => b.kg) && !isi.some((b) => b.salah);
  const sisa = harga.filter((h) => !baris.includes(h.id));

  const simpan = () => mulai(async () => {
    const h = await simpanNota({ kunjungan, warga, item: isi.filter((b) => b.kg).map((b) => ({ jenis: b.j.id, berat: b.kg! })) });
    if (h.ok) setLunas(h.total ?? total);
    else kabari(h.pesan, false);
  });

  if (lunas !== null) {
    return (
      <div className="mx-auto grid min-h-[70dvh] max-w-[560px] content-center text-center">
        <span className="animasi-timbul mx-auto grid size-20 place-items-center rounded-full bg-embun text-daun"><CheckCircle weight="fill" size={56} /></span>
        <h1 className="mt-7 text-[30px]">Serahkan ke {nama}</h1>
        <p className="angka mt-4 text-[clamp(64px,18vw,96px)]">{rupiah(lunas)}</p>
        <p className="mt-3 text-[17px] text-abu">
          Warga sudah menyetujui. Nota tersimpan ke akun rumah nomor {noRumah}.
        </p>
        <div className="mt-8 grid gap-2.5">
          {berikut && (
            <>
              <Link href={`/pengepul/gang/${kunjungan}/timbang/${berikut.id}`} className={tombol('utama')}>
                Lanjut Satu Jempol ke No. {berikut.no}, {berikut.nama}
                {hitungMundur !== null && hitungMundur > 0 ? ` (${hitungMundur}d)` : ''}
              </Link>
              {hitungMundur !== null && (
                <button
                  type="button"
                  onClick={() => setHitungMundur(null)}
                  className="text-[13px] font-semibold text-abu hover:text-tinta"
                >
                  Batalkan lanjut otomatis
                </button>
              )}
            </>
          )}
          <Link href={kembali} className={tombol(berikut ? 'polos' : 'utama')}>Kembali ke daftar rumah</Link>
        </div>
      </div>
    );
  }

  return (
    <form className="mx-auto max-w-[680px] pb-40 lg:mx-0 lg:pb-0" onSubmit={(e) => { e.preventDefault(); if (siap) simpan(); }}>
      <Link
        href={kembali}
        className="mb-4 inline-flex h-9 items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-white px-3.5 text-[13px] font-bold text-[#168f4d] shadow-2xs transition-colors hover:bg-[#eef8f2]"
      >
        <CaretLeft weight="bold" size={15} />
        <span>Kembali ke {gang}</span>
      </Link>

      {/* Header Kartu Timbangan */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-gradient-to-r from-[#168f4d] to-[#0f5c42] p-5 text-white shadow-sm">
        <div>
          <span className="inline-block rounded-full bg-white/16 px-2.5 py-0.5 text-[11px] font-semibold">
            Penimbangan Aktif · {gang}
          </span>
          <h1 className="mt-1.5 font-sans text-[24px] font-extrabold leading-tight text-white sm:text-[28px]">
            No. {noRumah}, {nama}
          </h1>
          <p className="mt-0.5 text-[13px] text-white/85">
            {kantong ? `Perkiraan ${kantong} kantong siap timbang` : 'Penimbangan langsung tanpa tanda awal'}
          </p>
        </div>
        <div className="rounded-[14px] border border-white/15 bg-black/18 px-4 py-2.5 text-right">
          <p className="text-[11px] text-white/75">Total Sementara</p>
          <p className="text-[20px] font-extrabold text-[#facc15]">{rupiah(total)}</p>
        </div>
      </div>

      {/* Nimbang Sambil Ngomong */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#bbf7d0] bg-[#eef8f2] px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-[#0f5c42]">Nimbang Sambil Ngomong</p>
          <p className="truncate text-[12px] text-abu">
            {teksSuara || 'Sebut jenis & berat, misal "Kardus 3,5" atau ketik manual.'}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleSuaraTimbang}
          className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[12px] font-bold transition-colors ${
            dengar
              ? 'bg-[#b91c1c] text-white'
              : 'bg-[#168f4d] text-white hover:bg-rimba'
          }`}
        >
          <Microphone weight="fill" size={15} />
          <span>{dengar ? 'Berhenti' : 'Sebut Jenis & Berat'}</span>
        </button>
      </div>

      <ul className={`${KARTU} divide-y divide-garis px-4 sm:px-6`}>
        {isi.map(({ j, teks, salah, uang }, i) => (
          <li key={j.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3.5 py-4">
            <IkonBarang ikon={j.ikon} className="size-11" />
            <label htmlFor={`b-${j.id}`} className="min-w-0"><b className="block text-[17px] leading-tight">{j.nama}</b><span className="text-[15px] text-abu">{uang ? rupiah(uang) : `${rupiah(j.perKg)} per kg`}</span></label>
            <span className="flex items-center gap-1">
              <span className={`flex items-baseline rounded-sedang border-2 bg-latar px-3.5 pt-3 pb-1.5 transition-colors focus-within:border-hutan focus-within:bg-white ${salah ? 'border-bata' : 'border-transparent'}`}>
                <input id={`b-${j.id}`} value={teks} onChange={(e) => setBerat((b) => ({ ...b, [j.id]: e.target.value }))} inputMode="decimal" autoComplete="off" placeholder="0" autoFocus={i === 0 && !lama.length} aria-invalid={salah || undefined} onFocus={(e) => e.target.select()}
                  className="angka w-[74px] bg-transparent text-right text-[30px] placeholder:text-abu/40 focus:outline-none" />
                <span className="ml-1.5 font-bold text-abu">kg</span>
              </span>
              <button type="button" aria-label={`Hapus ${j.nama}`} onClick={() => { setBaris((b) => b.filter((x) => x !== j.id)); setBerat(({ [j.id]: _, ...r }) => r); }} className="grid size-11 place-items-center rounded-full text-abu hover:bg-latar"><X weight="bold" size={18} /></button>
            </span>
            {salah && <p className="col-span-3 mt-2 font-semibold text-bata">Tulis berat seperti 1,5 atau 12.</p>}
          </li>
        ))}
        {baris.length === 0 && <li className="py-7 text-center text-abu">Pilih jenis barang yang mau ditimbang.</li>}
      </ul>
      {sisa.length > 0 && <button type="button" onClick={() => setTambah(true)} className={tombol('polos', 'besar', 'mt-2 w-full')}><Plus weight="bold" size={20} /> Tambah jenis barang</button>}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-garis bg-white px-5 pt-4 pb-[max(18px,env(safe-area-inset-bottom))] lg:static lg:mt-6 lg:rounded-besar lg:border-0 lg:p-7">
        <div className="mx-auto max-w-[620px]">
          <div className="mb-3 flex items-end justify-between gap-4">
            <div className="flex items-center gap-2 pb-1">
              <span className="text-[17px] font-semibold text-abu">Total</span>
              {total > 0 && (
                <button
                  type="button"
                  onClick={() => bacakanTeks(`Total ${total} rupiah.`)}
                  aria-label="Bacakan total"
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-garis bg-[#fafcfd] px-2.5 text-[11px] font-semibold text-tinta hover:bg-[#eef8f2]"
                >
                  <SpeakerHigh weight="fill" size={13} className="text-[#168f4d]" />
                  <span>Bacakan</span>
                </button>
              )}
            </div>
            <output className="angka text-[clamp(42px,11vw,58px)]" aria-live="polite">{rupiah(total)}</output>
          </div>

          <label className="mb-3 flex cursor-pointer items-center gap-2.5 rounded-[12px] border border-garis bg-[#fafcfd] px-3.5 py-2.5 text-[13px] font-medium text-tinta">
            <input
              type="checkbox"
              checked={setujuWarga}
              onChange={(e) => setSetujuWarga(e.target.checked)}
              className="size-4 accent-[#168f4d]"
            />
            <span>Warga sudah melihat hasil timbangan &amp; menyetujui nota</span>
          </label>

          <button type="submit" disabled={!siap || !setujuWarga || jalan} className={tombol('aksi', 'besar', 'w-full')}>
            {jalan ? 'Menyimpan nota' : 'Simpan nota dan bayar'}
          </button>
        </div>
      </div>

      <Lembar buka={tambah} tutup={() => setTambah(false)} judul="Tambah jenis barang">
        <ul className="grid gap-2">
          {sisa.map((h) => (
            <li key={h.id}><button type="button" onClick={() => { setBaris((b) => [...b, h.id]); setTambah(false); setTimeout(() => document.getElementById(`b-${h.id}`)?.focus(), 60); }} className="flex min-h-16 w-full items-center gap-3.5 rounded-sedang bg-latar px-4 text-left hover:bg-embun"><IkonBarang ikon={h.ikon} className="size-10" /><b className="flex-1 text-[17px]">{h.nama}</b><span className="text-abu">{rupiah(h.perKg)}</span></button></li>
          ))}
        </ul>
      </Lembar>
    </form>
  );
}

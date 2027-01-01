'use client';
import { Truck } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { rupiah } from '@/lib/angka';
import { Denah } from '../Denah';
import { IkonBarang } from '../dasar/IkonBarang';
import { Logo } from '../dasar/Logo';
import { tombol } from '../dasar/gaya';
import type { Adegan } from '../maket/adegan';

const NOMOR = [1, 3, 5, 7, 9, 11, 13];
const AWAL = [2, 0, 0, 0, 0, 1, 0];
const ISI_NOTA = [
  { nama: 'Kardus', ikon: 'kardus', berat: '4 kg', uang: 6000 },
  { nama: 'Botol plastik', ikon: 'botol', berat: '1,5 kg', uang: 3000 },
  { nama: 'Besi', ikon: 'besi', berat: '2 kg', uang: 8000 },
];

function Langkah({ waktu, judul, children, lebar = 'lg:max-w-[440px]' }: { waktu?: string; judul: string; children: ReactNode; lebar?: string }) {
  return (
    <div data-langkah className="flex min-h-dvh items-end px-4 pb-5 sm:px-8 lg:items-center lg:px-[max(32px,calc((100vw-1240px)/2))] lg:pb-0">
      <div className={`pointer-events-auto w-full rounded-besar bg-white p-6 sm:p-8 ${lebar}`}>
        {waktu && <p className="angka mb-3 text-[22px] text-hutan">{waktu}</p>}
        <h2 className="text-[clamp(28px,3vw,40px)]">{judul}</h2>
        {children}
      </div>
    </div>
  );
}

/**
 * Halaman pembuka dan cerita satu minggu. Maketnya menempel di layar selama halaman digulir;
 * posisi gulungan menentukan langkah cerita. Kalau WebGL tidak ada, denah datar yang dipakai.
 */
export function Cerita() {
  const wadah = useRef<HTMLElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const adegan = useRef<Adegan | null>(null);
  const lencana = useRef<(HTMLButtonElement | null)[]>([]);
  const [keadaan, setKeadaan] = useState<'muat' | 'siap' | 'datar'>('muat');
  const [tanda, setTanda] = useState(AWAL);
  const [pembuka, setPembuka] = useState(true);
  const [jalan, setJalan] = useState(false);
  const [hasil, setHasil] = useState<{ rumah: number; kantong: number } | null>(null);

  useEffect(() => {
    const k = kanvas.current!;
    const w = wadah.current!;
    let batal = false;
    let bersih = () => {};
    (async () => {
      // Judul dan tombol tampil dulu. Maketnya menyusul begitu peramban senggang.
      await new Promise<void>((ya) => ('requestIdleCallback' in window ? requestIdleCallback(() => ya(), { timeout: 1200 }) : setTimeout(ya, 200)));
      const { Adegan: Kelas, hurufRambu } = await import('../maket/adegan');
      await document.fonts.load(`800 64px ${hurufRambu()}`).catch(() => null);
      if (batal) return;
      let a: Adegan;
      try { a = new Kelas(k, matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { setKeadaan('datar'); return; }
      adegan.current = a;
      a.lencana = lencana.current;
      a.onSiang = (s) => w.style.setProperty('--siang', `${Math.round(s * 100)}%`);

      const blok = [...w.querySelectorAll<HTMLElement>('[data-langkah]')];
      let tengah: number[] = [];
      const ukur = () => { tengah = blok.map((b) => b.offsetTop + b.offsetHeight / 2); a.aturUkuran(); gulir(); };
      const gulir = () => {
        const y = scrollY - w.offsetTop + innerHeight / 2;
        let i = 0;
        while (i < tengah.length - 2 && y > tengah[i + 1]!) i++;
        const s = Math.max(0, Math.min(tengah.length - 1, i + (y - tengah[i]!) / (tengah[i + 1]! - tengah[i]!)));
        a.aturLangkah(s);
        setPembuka(s < 0.35);
      };
      const geser = (e: PointerEvent) => { if (e.pointerType === 'mouse') a.geser((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };
      const intip = new IntersectionObserver(([x]) => a.aturTampak(!!x?.isIntersecting));
      const ubah = new ResizeObserver(ukur);
      intip.observe(k);
      ubah.observe(k);
      addEventListener('scroll', gulir, { passive: true });
      addEventListener('pointermove', geser, { passive: true });
      ukur();
      setKeadaan('siap');
      bersih = () => { intip.disconnect(); ubah.disconnect(); removeEventListener('scroll', gulir); removeEventListener('pointermove', geser); a.buang(); adegan.current = null; };
    })();
    return () => { batal = true; bersih(); };
  }, []);

  const ketuk = (i: number) => {
    if (jalan) return;
    const n = tanda[i] ? 0 : 1 + ((i * 2 + 1) % 3);
    setHasil(null);
    setTanda((t) => t.map((x, j) => (j === i ? n : x)));
    adegan.current?.aturTanda(i, n);
  };
  const lewat = async () => {
    setHasil(null);
    setJalan(true);
    const h = adegan.current ? await adegan.current.lewat() : { rumah: tanda.filter(Boolean).length, kantong: tanda.reduce((a, b) => a + b, 0) };
    setJalan(false);
    setHasil(h);
    setTanda(NOMOR.map(() => 0));
  };
  const ada = tanda.filter(Boolean).length;
  const kabar = jalan ? 'Pak Slamet sedang lewat.'
    : hasil ? (hasil.rumah ? `${hasil.kantong} kantong dari ${hasil.rumah} rumah terangkut. Minggu depan ia datang lagi.` : 'Tidak ada yang menandai, dan Pak Slamet tetap lewat.')
      : ada ? `${ada} rumah menandai. Ketuk nomornya untuk mengubah.` : 'Semua rumah kosong. Coba tetap jalankan hari Rabu.';

  return (
    <section ref={wadah} className="relative" style={{ '--siang': '0%', backgroundColor: 'color-mix(in oklab, #d3ebde var(--siang), #0f5c42)' } as React.CSSProperties}>
      <div className="sticky top-0 h-dvh overflow-hidden">
        <canvas ref={kanvas} aria-hidden="true" onClick={(e) => { if (!pembuka) return; const r = e.currentTarget.getBoundingClientRect(); const i = adegan.current?.rumahDi(e.clientX - r.left, e.clientY - r.top) ?? -1; if (i >= 0) ketuk(i); }}
          className={`size-full transition-opacity duration-700 ${keadaan === 'siap' ? 'opacity-100' : 'opacity-0'}`} />
        <div role="group" aria-label="Tandai rumah di Gang Melati" className={`transition-opacity duration-300 ${pembuka && keadaan === 'siap' ? '' : 'pointer-events-none invisible opacity-0'}`}>
          {NOMOR.map((no, i) => (
            <button key={no} ref={(el) => { lencana.current[i] = el; }} type="button" disabled={jalan} aria-pressed={!!tanda[i]} onClick={() => ketuk(i)} aria-label={`Rumah nomor ${no}, ${tanda[i] ? `${tanda[i]} kantong` : 'belum menandai'}`}
              className={`angka absolute top-0 left-0 grid size-11 place-items-center rounded-full pt-1 text-[18px] shadow-[0_2px_10px_rgb(4_40_27/0.28)] transition-colors disabled:cursor-default ${tanda[i] ? 'bg-kuning text-kopi' : 'bg-white text-hutan hover:bg-pucuk'}`}>{no}</button>
          ))}
        </div>
        {keadaan === 'datar' && (
          <div className="absolute inset-x-5 bottom-28 mx-auto max-w-[640px] rounded-besar bg-hutan p-5 lg:right-16 lg:left-auto lg:w-1/2">
            <Denah jumlah={14} status="tiba" latar="gelap" keterangan="Denah Gang Melati" rumah={NOMOR.map((no, i) => ({ no, status: tanda[i] ? 'menandai' : 'terdaftar', kantong: tanda[i] }))} />
          </div>
        )}
      </div>

      <div className="pointer-events-none relative -mt-[100dvh]">
        <div data-langkah className="flex min-h-dvh flex-col px-5 py-6 text-white sm:px-8 lg:px-[max(32px,calc((100vw-1240px)/2))]">
          <header className="pointer-events-auto flex items-center justify-between gap-4">
            <Logo putih className="h-9 sm:h-10" />
            <nav aria-label="Utama" className="flex items-center gap-1 font-bold sm:gap-2">
              <a href="#rt" className="hidden min-h-11 items-center rounded-[12px] px-4 hover:bg-white/10 sm:inline-flex">Untuk pengurus RT</a>
              <a href="#tanya" className="hidden min-h-11 items-center rounded-[12px] px-4 hover:bg-white/10 md:inline-flex">Pertanyaan</a>
              <Link href="/masuk" className={tombol('terang', 'sedang')}>Masuk</Link>
            </nav>
          </header>
          {/* Teksnya tidak menangkap klik, supaya rumah di belakangnya tetap bisa diketuk. */}
          <div className="mt-[clamp(28px,7vh,84px)] max-w-[760px] [&_a]:pointer-events-auto">
            <h1 className="text-[clamp(40px,5.6vw,78px)] leading-[0.98] tracking-[-0.035em]">Pengepul datang tiap minggu, berapa pun isinya</h1>
            <p className="mt-5 max-w-[36ch] text-[clamp(17px,1.5vw,20px)] text-white/90">Satu hari tetap untuk setiap gang. Taruh barang bekas di depan rumah, terima uang tunai dan notanya.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/coba" className={tombol('aksi')}>Coba tanpa daftar</Link>
              <Link href="/daftar/rt" className={tombol('terang', 'besar', 'max-sm:hidden')}>Daftarkan RT-mu</Link>
            </div>
          </div>
          <div className="pointer-events-auto mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 self-start rounded-besar bg-rimba/85 p-3 pl-5 max-sm:w-full sm:w-[560px] max-sm:flex-col max-sm:items-stretch max-sm:pl-3">
            <p className="max-w-[34ch] flex-1 text-[15px] max-sm:px-1.5 max-sm:pt-1 leading-snug font-semibold sm:text-[16px]" aria-live="polite">{kabar}</p>
            <button type="button" onClick={lewat} disabled={jalan} className={tombol('lembut', 'sedang', 'shrink-0')}><Truck weight="fill" size={20} /> Jalankan Rabu</button>
          </div>
        </div>

        <Langkah waktu="Selasa, 16.00" judul="Mbak Sari menandai tiga kantong">
          <p className="mt-3 text-[18px] text-abu">Malamnya kantong itu ditaruh di depan rumah. Ia tidak perlu menunggu kabar siapa yang mau mengambil.</p>
          <ul className="mt-5 flex flex-wrap gap-2">{ISI_NOTA.map((b) => <li key={b.nama} className="flex items-center gap-2 rounded-[13px] bg-latar py-1.5 pr-4 pl-2 font-bold"><IkonBarang ikon={b.ikon} className="size-9" />{b.nama}</li>)}</ul>
        </Langkah>
        <Langkah waktu="Rabu, 07.00" judul="Pak Slamet masuk Gang Melati">
          <p className="mt-3 text-[18px] text-abu">Ia menekan tiba di mulut gang. Jamnya tercatat, dan semua warga gang bisa membacanya.</p>
        </Langkah>
        <div data-langkah className="flex min-h-dvh items-end px-4 pb-5 sm:px-8 lg:items-center lg:px-[max(32px,calc((100vw-1240px)/2))] lg:pb-0">
          <div className="sobek pointer-events-auto w-full bg-white px-6 py-9 sm:px-8 lg:max-w-[440px]">
            <h2 className="text-[clamp(26px,2.7vw,36px)]">Ditimbang di depan rumah, dibayar tunai</h2>
            <ul className="mt-5 border-t-2 border-dashed border-garis">
              {ISI_NOTA.map((b) => <li key={b.nama} className="flex items-center gap-3 border-b border-garis py-2.5"><IkonBarang ikon={b.ikon} className="size-9" /><span className="flex-1"><b>{b.nama}</b> <span className="ml-1 text-abu">{b.berat}</span></span><b className="angka pt-1 text-[19px]">{rupiah(b.uang)}</b></li>)}
            </ul>
            <p className="angka mt-6 text-[clamp(52px,6vw,72px)]">{rupiah(17000)}</p>
            <p className="mt-2 text-abu">Nota yang sama masuk ke akun Mbak Sari.</p>
          </div>
        </div>
        <Langkah waktu="Rabu, 09.00" judul="Gang Dahlia belum menandai apa pun">
          <p className="mt-3 text-[18px] text-abu">Pak Slamet tetap lewat, karena Rabu memang harinya Gang Dahlia. Warga yang lupa menandai masih bisa keluar membawa barangnya.</p>
        </Langkah>
      </div>
    </section>
  );
}

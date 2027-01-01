'use client';
import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { rupiah } from '@/lib/angka';
import { Denah } from '../Denah';
import { IkonBarang } from '../dasar/IkonBarang';
import type { Adegan } from '../maket/adegan';

const NOMOR = [1, 3, 5, 7, 9, 11, 13];
const AWAL = [2, 0, 0, 0, 0, 1, 0];
const ISI_NOTA = [
  { nama: 'Kardus', ikon: 'kardus', berat: '4 kg', uang: 6000 },
  { nama: 'Botol plastik', ikon: 'botol', berat: '1,5 kg', uang: 3000 },
  { nama: 'Besi', ikon: 'besi', berat: '2 kg', uang: 8000 },
];

function Langkah({ waktu, judul, children, lebar = 'lg:max-w-[420px]' }: { waktu?: string; judul: string; children: ReactNode; lebar?: string }) {
  return (
    <div data-langkah className="flex min-h-dvh items-end px-4 pb-6 sm:px-8 lg:items-center lg:px-[max(32px,calc((100vw-1200px)/2))] lg:pb-0">
      <div className={`pointer-events-auto w-full rounded-[24px] border border-white/40 bg-white/94 p-6 shadow-[0_24px_60px_-20px_rgba(10,30,22,0.28)] backdrop-blur-xl sm:p-8 ${lebar}`}>
        {waktu && <p className="angka mb-2.5 text-[15px] tracking-wide text-hutan uppercase">{waktu}</p>}
        <h2 className="text-[clamp(26px,2.8vw,36px)]">{judul}</h2>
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
    <section
      id="cara-kerja"
      ref={wadah}
      className="relative"
      style={{
        '--siang': '0%',
        backgroundColor: 'color-mix(in oklab, #d3ebde var(--siang), #093827)',
        backgroundImage:
          'radial-gradient(ellipse 72% 58% at 72% 52%, rgb(31 178 90 / 0.3), transparent 68%), radial-gradient(ellipse 50% 42% at 12% 18%, rgb(127 227 164 / 0.14), transparent 60%), linear-gradient(to right, rgb(255 255 255 / 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.045) 1px, transparent 1px), radial-gradient(rgb(255 255 255 / 0.08) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 64px 64px, 64px 64px, 16px 16px',
      } as React.CSSProperties}
    >
      <div className="sticky top-0 h-dvh overflow-hidden">
        {/* Latar pemandangan dunia nyata di belakang maket 3D, dengan scrim gelap di kiri agar teks tetap tajam */}
        <img
          src="/gambar/hero-komunitas.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-55 transition-opacity duration-700"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#062418]/92 via-[#093827]/70 to-[#093827]/30"
        />
        <canvas ref={kanvas} aria-hidden="true" onClick={(e) => { if (!pembuka) return; const r = e.currentTarget.getBoundingClientRect(); const i = adegan.current?.rumahDi(e.clientX - r.left, e.clientY - r.top) ?? -1; if (i >= 0) ketuk(i); }}
          className={`relative size-full transition-opacity duration-700 ${keadaan === 'siap' ? 'opacity-100' : 'opacity-0'}`} />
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
        <div data-langkah className="flex min-h-[calc(100dvh-4rem)] flex-col px-5 pt-10 pb-7 text-white sm:px-8 lg:px-[max(32px,calc((100vw-1200px)/2))]">
          {/* Teksnya tidak menangkap klik, supaya rumah di belakangnya tetap bisa diketuk. */}
          <div className="mt-[clamp(18px,4.5vh,56px)] max-w-[740px] [&_a]:pointer-events-auto">
            <h1 className="text-[clamp(42px,5.3vw,72px)] leading-[0.98] tracking-[-0.035em] [text-wrap:normal]">
              Sistem jemput terstruktur
              <br />
              <span className="text-pucuk">untuk setiap wilayah.</span>
            </h1>
            <p className="mt-5 max-w-[42ch] text-[clamp(17px,1.4vw,19px)] leading-relaxed text-white/85">
              Mengelola penjadwalan rutin, pencatatan timbangan tunai, dan laporan material terpilah dalam satu platform terintegrasi.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/daftar"
                className="group inline-flex min-h-[50px] items-center gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-6 text-[15px] font-bold text-[#0a261b] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.35)] transition-transform active:scale-[0.98]"
              >
                <span>Daftar Akun</span>
                <span className="grid size-8 place-items-center rounded-full bg-hutan text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight weight="bold" size={15} />
                </span>
              </Link>
              <Link
                href="/daftar/rt"
                className="inline-flex min-h-[50px] items-center rounded-full border border-white/25 bg-white/10 px-6 text-[15px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white/18 max-sm:hidden"
              >
                Daftarkan Wilayah
              </Link>
            </div>
          </div>

          <div className="pointer-events-auto mt-auto flex items-center gap-2.5 self-start text-[13px] font-medium text-white/70">
            <span className="grid size-7 place-items-center rounded-full border border-white/20 bg-white/8 backdrop-blur-md">
              <ArrowDown weight="bold" size={13} className="text-pucuk" />
            </span>
            <span>Gulir ke bawah atau ketuk rumah pada maket</span>
          </div>
        </div>

        <Langkah waktu="Selasa · 16.00" judul="Warga menandai tiga kantong">
          <p className="mt-3 text-[16px] leading-relaxed text-abu">Kantong ditaruh di depan rumah tanpa perlu menunggu kabar siapa yang akan mengambil.</p>
          <ul className="mt-5 flex flex-wrap gap-2">{ISI_NOTA.map((b) => <li key={b.nama} className="flex items-center gap-2 rounded-full bg-latar py-1.5 pr-3.5 pl-2 text-[14px] font-bold"><IkonBarang ikon={b.ikon} className="size-7" />{b.nama}</li>)}</ul>
        </Langkah>
        <Langkah waktu="Rabu · 07.00" judul="Petugas masuk wilayah">
          <p className="mt-3 text-[16px] leading-relaxed text-abu">Petugas menekan tiba di pintu masuk. Jamnya tercatat otomatis dan terbaca oleh seluruh warga.</p>
        </Langkah>
        <div data-langkah className="flex min-h-dvh items-end px-4 pb-6 sm:px-8 lg:items-center lg:px-[max(32px,calc((100vw-1200px)/2))] lg:pb-0">
          <div className="sobek pointer-events-auto w-full bg-white px-6 py-9 shadow-[0_24px_60px_-20px_rgba(10,30,22,0.28)] sm:px-8 lg:max-w-[420px]">
            <h2 className="text-[clamp(24px,2.5vw,32px)]">Ditimbang di tempat, dibayar tunai</h2>
            <ul className="mt-5 border-t-2 border-dashed border-garis">
              {ISI_NOTA.map((b) => <li key={b.nama} className="flex items-center gap-3 border-b border-garis py-2.5"><IkonBarang ikon={b.ikon} className="size-8" /><span className="flex-1 text-[15px]"><b>{b.nama}</b> <span className="ml-1 text-abu">{b.berat}</span></span><b className="angka pt-1 text-[17px]">{rupiah(b.uang)}</b></li>)}
            </ul>
            <p className="angka mt-5 text-[clamp(44px,5vw,60px)] text-hutan">{rupiah(17000)}</p>
            <p className="mt-1.5 text-[14px] text-abu">Nota digital otomatis tersimpan di akun warga.</p>
          </div>
        </div>
        <Langkah waktu="Rabu · 09.00" judul="Tetap lewat meski masih kosong">
          <p className="mt-3 text-[16px] leading-relaxed text-abu">Jadwal tetap berjalan sesuai hari wilayahnya. Warga yang baru sempat menaruh barang tetap terlayani.</p>
        </Langkah>
      </div>
    </section>
  );
}

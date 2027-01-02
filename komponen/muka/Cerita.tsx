'use client';
import { Play } from '@phosphor-icons/react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { rupiah } from '@/lib/angka';
import petang from '@/public/foto/petang.webp';
import siang from '@/public/foto/siang.webp';
import { Denah } from '../Denah';
import { tombol } from '../dasar/gaya';
import { IkonBarang } from '../dasar/IkonBarang';
import type { Adegan } from '../maket/adegan';

const NOMOR = [1, 3, 5, 7, 9, 11, 13];
const AWAL = [2, 0, 0, 0, 0, 1, 0];
const ISI_NOTA = [
  { nama: 'Kardus', ikon: 'kardus', berat: '4 kg', uang: 6000 },
  { nama: 'Botol plastik', ikon: 'botol', berat: '1,5 kg', uang: 3000 },
  { nama: 'Besi', ikon: 'besi', berat: '2 kg', uang: 8000 },
];

const RATA = 'flex min-h-dvh items-end px-4 pb-6 sm:px-8 lg:items-center lg:px-[max(32px,calc((100vw-1240px)/2))] lg:pb-0';

function Langkah({ waktu, judul, children }: { waktu: string; judul: string; children: ReactNode }) {
  return (
    <div data-langkah className={RATA}>
      <div className="pointer-events-auto w-full rounded-besar bg-white p-6 shadow-[0_30px_70px_-30px_rgb(4_30_20/0.65)] sm:p-8 lg:max-w-[430px]">
        <p className="angka mb-3 text-[19px] text-hutan">{waktu}</p>
        <h2 className="text-[clamp(27px,2.9vw,38px)]">{judul}</h2>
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
        w.style.setProperty('--jalan', s.toFixed(3));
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
      : ada ? `${ada} rumah menandai. Ketuk untuk mengubah.` : 'Semua rumah kosong. Coba tetap jalankan hari Rabu.';

  return (
    <section
      id="cara-kerja"
      ref={wadah}
      className="relative"
      style={{ '--siang': '0%', '--jalan': 0 } as React.CSSProperties}
    >
      <div className="sticky top-0 h-dvh overflow-hidden bg-rimba">
        {/* Foto asli di belakang maket: petang saat warga menandai, lalu siang saat pengepul datang. */}
        <div aria-hidden="true" className="absolute inset-x-0 -top-[4%] h-[112%] will-change-transform" style={{ transform: 'translate3d(0, calc(var(--jalan) * -1.6%), 0) scale(calc(1 + var(--jalan) * 0.012))' }}>
          <Image src={petang} alt="" fill priority sizes="100vw" className="object-cover object-[50%_35%]" />
          <Image src={siang} alt="" fill sizes="100vw" className="object-cover object-[50%_60%]" style={{ opacity: 'var(--siang)' }} />
        </div>
        <div aria-hidden="true" className="tirai-petang absolute inset-0" style={{ opacity: 'calc(100% - var(--siang))' }} />
        <div aria-hidden="true" className="tirai-siang absolute inset-0" style={{ opacity: 'var(--siang)' }} />
        <canvas ref={kanvas} aria-hidden="true" onClick={(e) => { if (!pembuka) return; const r = e.currentTarget.getBoundingClientRect(); const i = adegan.current?.rumahDi(e.clientX - r.left, e.clientY - r.top) ?? -1; if (i >= 0) ketuk(i); }}
          className={`relative size-full transition-opacity duration-700 ${keadaan === 'siap' ? 'opacity-100' : 'opacity-0'}`} />
        <div role="group" aria-label="Tandai rumah di Gang Melati" className={`transition-opacity duration-300 ${pembuka && keadaan === 'siap' ? '' : 'pointer-events-none invisible opacity-0'}`}>
          {NOMOR.map((no, i) => (
            <button key={no} ref={(el) => { lencana.current[i] = el; }} type="button" disabled={jalan} aria-pressed={!!tanda[i]} onClick={() => ketuk(i)} aria-label={`Rumah nomor ${no}, ${tanda[i] ? `${tanda[i]} kantong` : 'belum menandai'}`}
              className={`angka absolute top-0 left-0 grid size-11 place-items-center rounded-full pt-1 text-[18px] shadow-[0_2px_10px_rgb(4_40_27/0.28)] transition-colors duration-150 disabled:cursor-default ${tanda[i] ? 'bg-kuning text-kopi' : 'bg-white text-hutan hover:bg-pucuk'}`}>{no}</button>
          ))}
        </div>
        {keadaan === 'datar' && (
          <div className="absolute inset-x-5 bottom-28 mx-auto max-w-[640px] rounded-besar bg-hutan p-5 lg:right-16 lg:left-auto lg:w-1/2">
            <Denah jumlah={14} status="tiba" latar="gelap" keterangan="Denah Gang Melati" rumah={NOMOR.map((no, i) => ({ no, status: tanda[i] ? 'menandai' : 'terdaftar', kantong: tanda[i] }))} />
          </div>
        )}
      </div>

      <div className="pointer-events-none relative -mt-[100dvh]">
        <div data-langkah className="flex min-h-dvh flex-col px-5 pt-[clamp(104px,16vh,150px)] pb-5 text-white sm:px-8 lg:px-[max(32px,calc((100vw-1240px)/2))]">
          {/* Teksnya tidak menangkap klik, supaya rumah di belakangnya tetap bisa diketuk. */}
          <div className="max-w-[760px] [&_a]:pointer-events-auto">
            <h1 className="text-[clamp(41px,7vw,64px)] leading-[0.97] lg:text-[clamp(56px,5.7vw,80px)] [text-shadow:0_4px_34px_rgb(3_22_15/0.45)]">Pengepul datang tiap minggu, berapa pun isinya.</h1>
            <p className="mt-5 max-w-[44ch] text-[clamp(17px,1.5vw,20px)] leading-relaxed text-white [text-shadow:0_2px_16px_rgb(3_22_15/0.5)]">Satu gang punya satu hari jemput. Barang bekas ditimbang di depan rumah dan dibayar tunai saat itu juga.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/coba" className={tombol('aksi')}>Coba tanpa daftar</Link><Link href="/daftar/rt" className={tombol('terang', 'besar', 'border border-white/25 backdrop-blur-md max-sm:hidden')}>Daftarkan RT</Link></div>
          </div>
          <div className={`mt-auto flex flex-col gap-2.5 self-stretch rounded-[22px] border border-white/16 bg-rimba/88 p-2.5 backdrop-blur-md sm:flex-row sm:items-center sm:gap-4 sm:pl-5 transition-opacity duration-300 sm:self-start lg:self-end ${keadaan === 'muat' ? 'opacity-0' : ''}`}>
            <p aria-live="polite" className="max-w-[46ch] px-2 pt-1 text-[15px] leading-snug font-semibold sm:p-0 sm:text-[16px]">{kabar}</p>
            <button type="button" disabled={jalan} onClick={lewat} className={tombol('terang', 'sedang', 'pointer-events-auto shrink-0')}><Play weight="fill" size={18} /> Jalankan hari Rabu</button>
          </div>
        </div>

        <Langkah waktu="Selasa, 16.00" judul="Mbak Sari menandai tiga kantong">
          <p className="mt-3 text-[17px] text-abu">Cukup sekali ketuk dari HP. Kantongnya ditaruh di depan rumah.</p>
          <ul className="mt-5 flex flex-wrap gap-2">{ISI_NOTA.map((b) => <li key={b.nama} className="flex items-center gap-2 rounded-full bg-latar py-1.5 pr-4 pl-2 text-[15px] font-bold"><IkonBarang ikon={b.ikon} className="size-7" />{b.nama}</li>)}</ul>
        </Langkah>
        <Langkah waktu="Rabu, 07.00" judul="Pak Slamet tiba di gang">
          <p className="mt-3 text-[17px] text-abu">Ia menekan tiba di mulut gang. Jamnya tercatat, dan semua warga gang bisa melihatnya.</p>
        </Langkah>
        <div data-langkah className={RATA}>
          <div className="sobek pointer-events-auto w-full bg-white px-6 py-9 sm:px-8 lg:max-w-[430px]">
            <h2 className="text-[clamp(24px,2.5vw,32px)]">Ditimbang, lalu dibayar tunai</h2>
            <ul className="mt-5 border-t-2 border-dashed border-garis">
              {ISI_NOTA.map((b) => <li key={b.nama} className="flex items-center gap-3 border-b border-garis py-2.5"><IkonBarang ikon={b.ikon} className="size-8" /><span className="flex-1 text-[15px]"><b>{b.nama}</b> <span className="ml-1 text-abu">{b.berat}</span></span><b className="angka pt-1 text-[17px]">{rupiah(b.uang)}</b></li>)}
            </ul>
            <p className="angka mt-5 text-[clamp(44px,5vw,60px)] text-hutan">{rupiah(17000)}</p>
            <p className="mt-1.5 text-[14px] text-abu">Notanya tersimpan di akun Mbak Sari.</p>
          </div>
        </div>
        <Langkah waktu="Rabu, 09.00" judul="Gang yang kosong tetap didatangi">
          <p className="mt-3 text-[17px] text-abu">Karena harinya tidak pernah bolong, warga yang lupa menandai tetap bisa keluar membawa barang.</p>
        </Langkah>
      </div>
    </section>
  );
}

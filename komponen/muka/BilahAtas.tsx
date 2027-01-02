'use client';
import { List, X } from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Logo } from '../dasar/Logo';
import { tombol } from '../dasar/gaya';

const TAUTAN = [
  { nama: 'Cara kerja', ke: '/#cara-kerja', bagian: 'cara-kerja' },
  { nama: 'Aplikasi', ke: '/#aplikasi', bagian: 'aplikasi' },
  { nama: 'Rute', ke: '/#rute', bagian: 'rute' },
  { nama: 'Paket', ke: '/paket', bagian: 'paket' },
  { nama: 'Tentang', ke: '/tentang', bagian: '' },
];

/**
 * Bilah melayang. Di puncak halaman lebar dan bening, begitu digulir menyusut menjadi pil putih.
 * Penanda di belakang menu berpindah ke bagian yang sedang dibaca, garis di dasarnya menunjukkan sejauh mana halaman sudah digulir.
 */
export function BilahAtas({ foto = false }: { foto?: boolean }) {
  const jalur = usePathname();
  const [buka, setBuka] = useState(false);
  const [ringkas, setRingkas] = useState(false);
  const [bagian, setBagian] = useState('');
  const [sorot, setSorot] = useState<number | null>(null);
  const bilah = useRef<HTMLDivElement>(null);
  const menu = useRef<(HTMLAnchorElement | null)[]>([]);
  const penanda = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let bingkai = 0;
    const isi = jalur === '/' ? [...document.querySelectorAll<HTMLElement>('main section')] : [];
    const hitung = () => {
      bingkai = 0;
      setRingkas(scrollY > 32);
      bilah.current?.style.setProperty('--maju', String(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))));
      let kini = '';
      for (const el of isi) if (el.getBoundingClientRect().top < innerHeight * 0.45) kini = el.id;
      setBagian(scrollY > 32 ? kini : '');
    };
    const gulir = () => { bingkai ||= requestAnimationFrame(hitung); };
    hitung();
    addEventListener('scroll', gulir, { passive: true });
    addEventListener('resize', gulir);
    return () => { cancelAnimationFrame(bingkai); removeEventListener('scroll', gulir); removeEventListener('resize', gulir); };
  }, [jalur]);

  useEffect(() => {
    if (!buka) return;
    const tutup = (e: KeyboardEvent) => { if (e.key === 'Escape') setBuka(false); };
    addEventListener('keydown', tutup);
    return () => removeEventListener('keydown', tutup);
  }, [buka]);

  const aktif = TAUTAN.findIndex((t) => (jalur === '/' ? t.bagian !== '' && t.bagian === bagian : t.ke === jalur));
  const tunjuk = sorot ?? aktif;
  useEffect(() => {
    const [p, el] = [penanda.current, menu.current[tunjuk]];
    if (!p) return;
    if (!el) { p.style.opacity = '0'; return; }
    p.style.opacity = '1';
    p.style.width = `${el.offsetWidth}px`;
    p.style.transform = `translateX(${el.offsetLeft}px)`;
  }, [tunjuk, ringkas]);

  const bening = foto && !ringkas && !buka;
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          ref={bilah}
          className={`pointer-events-auto relative mx-auto overflow-hidden border transition-[max-width,background-color,border-color,box-shadow,border-radius] duration-500 ease-rem ${buka ? 'rounded-[28px]' : 'rounded-[36px]'} ${ringkas ? 'max-w-[940px]' : 'max-w-[1240px]'} ${
            bening ? 'border-white/22 bg-rimba/35 backdrop-blur-md' : 'border-hutan/8 bg-white/95 shadow-[0_18px_44px_-20px_rgb(6_36_26/0.5),0_2px_6px_rgb(6_36_26/0.06)] backdrop-blur-xl'
          }`}
        >
          <div className={`flex items-center justify-between gap-3 pr-2 pl-5 transition-[height] duration-500 ease-rem sm:pl-6 ${ringkas ? 'h-[60px]' : 'h-[68px]'}`}>
            <Link href="/" className="shrink-0 rounded-full" aria-label="Beranda ECOVA"><Logo putih={bening} className={`transition-[height] duration-500 ease-rem ${ringkas ? 'h-8' : 'h-9'}`} /></Link>
            <nav aria-label="Menu utama" onMouseLeave={() => setSorot(null)} className="relative hidden items-center lg:flex">
              <span ref={penanda} aria-hidden="true" className={`absolute inset-y-0 left-0 rounded-full opacity-0 transition-[transform,width,opacity,background-color] duration-300 ease-rem ${bening ? 'bg-white/16' : 'bg-embun'}`} />
              {TAUTAN.map((t, i) => (
                <Link key={t.ke} ref={(el) => { menu.current[i] = el; }} href={t.ke} onMouseEnter={() => setSorot(i)} onFocus={() => setSorot(i)} onBlur={() => setSorot(null)} aria-current={aktif === i ? (jalur === '/' ? 'location' : 'page') : undefined}
                  className={`relative flex min-h-11 items-center rounded-full px-4 text-[15px] font-bold transition-colors duration-200 ${bening ? 'text-white' : tunjuk === i ? 'text-hutan' : 'text-abu'}`}>{t.nama}</Link>
              ))}
            </nav>
            <div className="flex items-center gap-1">
              <Link href="/masuk" className={`hidden min-h-11 items-center rounded-full px-4 text-[15px] font-bold transition-colors sm:flex ${bening ? 'text-white hover:bg-white/14' : 'text-hutan hover:bg-embun'}`}>Masuk</Link>
              <Link href="/coba" className={tombol(bening ? 'aksi' : 'utama', 'sedang', 'rounded-full! whitespace-nowrap')}><span className="sm:hidden">Coba</span><span className="max-sm:hidden">Coba sekarang</span></Link>
              <button type="button" onClick={() => setBuka((v) => !v)} aria-expanded={buka} aria-controls="menu-hp" aria-label={buka ? 'Tutup menu' : 'Buka menu'} className={`grid size-11 place-items-center rounded-full lg:hidden ${bening ? 'text-white hover:bg-white/14' : 'text-hutan hover:bg-embun'}`}>{buka ? <X weight="bold" size={22} /> : <List weight="bold" size={22} />}</button>
            </div>
          </div>
          <div id="menu-hp" inert={!buka} className={`grid transition-[grid-template-rows] duration-400 ease-rem lg:hidden ${buka ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
            <nav aria-label="Menu" className="overflow-hidden">
              <div className="grid px-3 pt-1 pb-4">
                {[...TAUTAN, { nama: 'Masuk', ke: '/masuk' }, { nama: 'Daftarkan RT', ke: '/daftar/rt' }].map((t) => <Link key={t.ke} href={t.ke} onClick={() => setBuka(false)} className="flex min-h-13 items-center rounded-sedang px-4 text-[18px] font-bold hover:bg-latar">{t.nama}</Link>)}
              </div>
            </nav>
          </div>
          <span aria-hidden="true" className={`gradasi-rute absolute inset-x-0 bottom-0 h-[3px] origin-left transition-opacity duration-300 ${ringkas && !buka ? '' : 'opacity-0'}`} style={{ transform: 'scaleX(var(--maju, 0))' }} />
        </div>
      </header>
      {!foto && <div aria-hidden="true" className="h-[92px]" />}
    </>
  );
}

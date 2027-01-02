'use client';
import { ArrowRight } from '@phosphor-icons/react';
import Image, { type StaticImageData } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { mulaiContoh } from '@/lib/aksi/contoh';
import fotoPengepul from '@/public/foto/pikap.webp';
import fotoWarga from '@/public/foto/perumahan.webp';
import fotoPengelola from '@/public/foto/siang.webp';
import pengelola from '@/public/mockup/pengelola.webp';
import pengepul from '@/public/mockup/pengepul.webp';
import warga from '@/public/mockup/warga.webp';
import { tombol } from '../dasar/gaya';

const PERAN: { id: string; nama: string; judul: string; isi: string; hp: StaticImageData; foto: StaticImageData }[] = [
  { id: 'warga', nama: 'Warga', judul: 'Tandai barang sekali ketuk', isi: 'Jadwal minggu ini ada di halaman pertama. Kalau rumahmu kosong, tekan kosong. Pengepulnya tetap lewat.', hp: warga, foto: fotoWarga },
  { id: 'pengepul', nama: 'Pengepul', judul: 'Rutenya sudah tersusun', isi: 'Tiap pagi jemput, urutan gang dan jumlah kantongnya sudah jelas. Setelah menimbang, totalnya langsung muncul.', hp: pengepul, foto: fotoPengepul },
  { id: 'pengelola', nama: 'Pengelola RT', judul: 'Yang butuh keputusan tampil paling atas', isi: 'Petugas berhalangan, nota yang tidak cocok, sampai uang kas. Sisanya berjalan sendiri sesuai jadwal.', hp: pengelola, foto: fotoPengelola },
];

function Masuk({ id, nama }: { id: string; nama: string }) {
  const { pending } = useFormStatus();
  return <button name="peran" value={id} disabled={pending} className={tombol('aksi', 'besar', 'mt-7')}>{pending ? 'Menyiapkan ruang' : `Coba jadi ${nama}`}<ArrowRight weight="bold" size={18} className="maju" /></button>;
}

/** Tiga peran di atas foto tempatnya masing-masing. Foto dan HP berganti saat perannya sampai di tengah layar. */
export function TigaLayar() {
  const wadah = useRef<HTMLElement>(null);
  const langkah = useRef<(HTMLLIElement | null)[]>([]);
  const isi = useRef<(HTMLSpanElement | null)[]>([]);
  const panggung = useRef<HTMLDivElement>(null);
  const [aktif, setAktif] = useState(0);

  useEffect(() => {
    let bingkai = 0;
    const hitung = () => {
      bingkai = 0;
      const tengah = innerHeight / 2;
      let kini = 0;
      langkah.current.forEach((el, i) => {
        const r = el!.getBoundingClientRect();
        if (r.top < tengah) kini = i;
        isi.current[i]?.style.setProperty('transform', `scaleX(${Math.max(0, Math.min(1, (tengah - r.top) / r.height))})`);
      });
      setAktif(kini);
    };
    const gulir = () => { bingkai ||= requestAnimationFrame(hitung); };
    const geser = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      panggung.current?.style.setProperty('--gx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
      panggung.current?.style.setProperty('--gy', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
    };
    const w = wadah.current!;
    hitung();
    addEventListener('scroll', gulir, { passive: true });
    addEventListener('resize', gulir);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) w.addEventListener('pointermove', geser, { passive: true });
    return () => { cancelAnimationFrame(bingkai); removeEventListener('scroll', gulir); removeEventListener('resize', gulir); w.removeEventListener('pointermove', geser); };
  }, []);

  return (
    <section id="aplikasi" ref={wadah} aria-labelledby="judul-aplikasi" className="relative bg-rimba text-white">
      <div className="sticky top-0 h-dvh overflow-hidden">
        {PERAN.map((p, i) => <Image key={p.id} src={p.foto} alt="" aria-hidden="true" fill sizes="100vw" className={`object-cover transition-[opacity,scale] duration-[900ms] ease-rem ${aktif === i ? 'opacity-100' : 'scale-[1.06] opacity-0'}`} />)}
        <div aria-hidden="true" className="tirai-peran absolute inset-0" />
        <div ref={panggung} aria-hidden="true" className="absolute inset-y-0 right-[max(3vw,calc((100vw-1240px)/2-20px))] hidden w-[min(46vw,600px)] [perspective:1400px] lg:block">
          {PERAN.map((p, i) => (
            <div key={p.id} className="absolute inset-0 grid place-items-center transition-[opacity,transform] duration-700 ease-rem" style={{ opacity: aktif === i ? 1 : 0, transform: `translate3d(0, ${(i - aktif) * 16}%, 0) rotate(${(i - aktif) * 7}deg) scale(${aktif === i ? 1 : 0.92})` }}>
              <Image src={p.hp} alt="" sizes="520px" className="h-[min(84vh,800px)] w-auto drop-shadow-[0_50px_50px_rgb(2_18_12/0.55)] transition-transform duration-500 ease-out" style={{ transform: 'translateY(2%) rotateY(calc(var(--gx, 0) * 7deg)) rotateX(calc(var(--gy, 0) * -5deg))' }} />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-7 hidden px-[max(32px,calc((100vw-1240px)/2))] lg:block">
          <ul className="grid max-w-[520px] grid-cols-3 gap-4">
            {PERAN.map((p, i) => (
              <li key={p.id}>
                <button type="button" aria-pressed={aktif === i} onClick={() => langkah.current[i]?.scrollIntoView({ block: 'start' })} className={`w-full pt-3 pb-2 text-left text-[15px] font-bold transition-opacity ${aktif === i ? '' : 'opacity-80 hover:opacity-100'}`}>
                  <span aria-hidden="true" className="mb-2.5 block h-[3px] overflow-hidden rounded-full bg-white/28"><span ref={(el) => { isi.current[i] = el; }} className="block h-full origin-left bg-kuning" style={{ transform: 'scaleX(0)' }} /></span>{p.nama}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="pointer-events-none relative -mt-[100dvh] px-5 sm:px-8 lg:px-[max(32px,calc((100vw-1240px)/2))]">
        <ol>
          {PERAN.map((p, i) => (
            <li key={p.id} ref={(el) => { langkah.current[i] = el; }} className="flex min-h-dvh flex-col justify-center pt-28 pb-10 lg:pt-20 lg:pb-28">
              {i === 0 && <h2 id="judul-aplikasi" className="mb-10 max-w-[15ch] text-[clamp(36px,4.6vw,62px)] leading-[1] lg:mb-14">Tiga orang, satu catatan yang sama</h2>}
              <div className="pointer-events-auto max-w-[500px]">
                <p className="text-[18px] font-bold text-kuning">{p.nama}</p>
                <h3 className={`mt-2 ${i === 0 ? 'text-[clamp(26px,2.5vw,34px)]' : 'text-[clamp(32px,4.2vw,56px)] leading-[1.02]'}`}>{p.judul}</h3>
                <p className="mt-4 max-w-[42ch] text-[18px] leading-relaxed text-white/92">{p.isi}</p>
                <form action={mulaiContoh}><Masuk id={p.id} nama={p.nama} /></form>
              </div>
              <Image src={p.hp} alt={`Layar ${p.nama} di aplikasi ECOVA`} sizes="(min-width: 1024px) 1px, 70vw" className="mx-auto mt-10 h-auto w-[min(70vw,290px)] drop-shadow-[0_34px_34px_rgb(2_18_12/0.5)] lg:hidden" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

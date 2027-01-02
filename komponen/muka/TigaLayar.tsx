'use client';
import { ArrowRight } from '@phosphor-icons/react';
import Image, { type StaticImageData } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { mulaiContoh } from '@/lib/aksi/contoh';
import pengelola from '@/public/layar/pengelola.webp';
import pengepul from '@/public/layar/pengepul.webp';
import warga from '@/public/layar/warga.webp';
import { tombol } from '../dasar/gaya';

const PERAN: { id: string; nama: string; judul: string; isi: string; gambar: StaticImageData }[] = [
  { id: 'warga', nama: 'Warga', judul: 'Tandai barang sekali ketuk', isi: 'Jadwal minggu ini ada di halaman pertama. Kalau rumahmu kosong, tekan kosong. Pengepulnya tetap lewat.', gambar: warga },
  { id: 'pengepul', nama: 'Pengepul', judul: 'Rutenya sudah tersusun', isi: 'Tiap pagi jemput, urutan gang dan jumlah kantongnya sudah jelas. Setelah menimbang, totalnya langsung muncul.', gambar: pengepul },
  { id: 'pengelola', nama: 'Pengelola RT', judul: 'Yang butuh keputusan tampil paling atas', isi: 'Petugas berhalangan, nota yang tidak cocok, sampai uang kas. Sisanya berjalan sendiri sesuai jadwal.', gambar: pengelola },
];

function Masuk({ id, nama }: { id: string; nama: string }) {
  const { pending } = useFormStatus();
  return <button name="peran" value={id} disabled={pending} className={tombol('lembut', 'besar', 'mt-6')}>{pending ? 'Menyiapkan ruang' : `Coba jadi ${nama}`}<ArrowRight weight="bold" size={18} className="maju" /></button>;
}

const Hp = ({ gambar, nama, utama }: { gambar: StaticImageData; nama: string; utama?: boolean }) => <Image src={gambar} alt={`Layar ${nama} di aplikasi ECOVA`} sizes="360px" priority={utama} className="h-auto w-full" />;

/** Jalur hijau terisi mengikuti gulungan, dan layar di HP berganti saat perannya sampai di tengah. */
export function TigaLayar() {
  const daftar = useRef<HTMLOListElement>(null);
  const isi = useRef<HTMLSpanElement>(null);
  const ujung = useRef<HTMLSpanElement>(null);
  const [aktif, setAktif] = useState(0);
  useEffect(() => {
    const el = daftar.current!;
    let bingkai = 0;
    const hitung = () => {
      bingkai = 0;
      const r = el.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (innerHeight * 0.55 - r.top) / r.height));
      isi.current!.style.transform = `scaleY(${t})`;
      ujung.current!.style.transform = `translateY(${t * r.height}px)`;
      setAktif(Math.min(PERAN.length - 1, Math.floor(t * PERAN.length)));
    };
    const gulir = () => { bingkai ||= requestAnimationFrame(hitung); };
    hitung();
    addEventListener('scroll', gulir, { passive: true });
    addEventListener('resize', gulir);
    return () => { cancelAnimationFrame(bingkai); removeEventListener('scroll', gulir); removeEventListener('resize', gulir); };
  }, []);

  return (
    <section id="aplikasi" aria-labelledby="judul-aplikasi" className="scroll-mt-20 bg-white px-5 pt-20 sm:px-8 lg:pt-28">
      <div className="mx-auto max-w-[1240px]">
        <h2 id="judul-aplikasi" className="max-w-[16ch] text-[clamp(36px,5vw,64px)] leading-[1]">Tiga orang, satu catatan yang sama</h2>
        <div className="mt-12 grid lg:mt-0 lg:grid-cols-[1fr_420px] lg:gap-20">
          <ol ref={daftar} className="relative pl-9 sm:pl-14">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2 rounded-full bg-garis"><span ref={isi} className="block h-full origin-top rounded-full" style={{ background: 'linear-gradient(#0a3d2c, #1fb25a 70%, #7fe3a4)', transform: 'scaleY(0)' }} /></span>
            <span ref={ujung} aria-hidden="true" className="absolute top-[-11px] left-[-7px] size-[22px] rounded-full border-[6px] border-hutan bg-white" />
            {PERAN.map((p, i) => (
              <li key={p.id} className="pb-14 lg:flex lg:min-h-[78vh] lg:flex-col lg:justify-center lg:pb-0">
                <p className={`text-[19px] font-bold text-hutan transition-colors duration-300 ${aktif === i ? '' : 'lg:text-abu'}`}>{p.nama}</p>
                <h3 className={`mt-2 max-w-[15ch] text-[clamp(29px,3.7vw,48px)] transition-colors duration-300 ${aktif === i ? '' : 'lg:text-abu'}`}>{p.judul}</h3>
                <p className="mt-4 max-w-[42ch] text-[18px] text-abu">{p.isi}</p>
                <form action={mulaiContoh}><Masuk id={p.id} nama={p.nama} /></form>
                <div className="mt-8 h-[460px] max-w-[330px] overflow-hidden rounded-t-[38px] border-[9px] border-b-0 border-tinta bg-latar lg:hidden"><Hp gambar={p.gambar} nama={p.nama} /></div>
              </li>
            ))}
          </ol>
          <div className="max-lg:hidden">
            <div className="sticky top-[calc(50vh-320px)] mx-auto mt-[calc(39vh-340px)] mb-[calc(39vh-340px)] h-[700px] w-[346px] overflow-hidden rounded-[48px] border-[11px] border-tinta bg-latar">
              {PERAN.map((p, i) => <div key={p.id} aria-hidden={aktif !== i} className="absolute inset-0 bg-latar transition-transform duration-500 ease-rem" style={{ transform: `translateY(${i <= aktif ? 0 : 101}%)` }}><Hp gambar={p.gambar} nama={p.nama} utama={i === 0} /></div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

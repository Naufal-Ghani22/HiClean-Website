import { CaretDown } from '@phosphor-icons/react/dist/ssr';
import Image from 'next/image';
import { AturSekali } from '@/komponen/muka/AturSekali';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { Cerita } from '@/komponen/muka/Cerita';
import { CobaTimbang } from '@/komponen/muka/CobaTimbang';
import { KakiSitus } from '@/komponen/muka/KakiSitus';
import { Lapak } from '@/komponen/muka/Lapak';
import { PaketHarga } from '@/komponen/muka/PaketHarga';
import { PetaMuka } from '@/komponen/muka/PetaMuka';
import { TigaLayar } from '@/komponen/muka/TigaLayar';
import perumahan from '@/public/foto/perumahan.webp';

const TANYA = [
  ['Siapa pengepulnya?', 'Orang yang dipilih dan didaftarkan pengelola RT, biasanya yang memang sudah langganan keliling. Namanya tertulis di jadwal dan di setiap nota.'],
  ['Kalau minggu ini tidak ada barang?', 'Tekan kosong, atau biarkan saja. Pengepul tetap lewat pada hari yang sama, jadi minggu depan kamu tidak perlu bertanya lagi.'],
  ['Kalau pengepulnya berhalangan?', 'Ia menekan berhalangan, lalu pengelola menunjuk pengganti untuk hari itu. Warga langsung melihat nama penggantinya dan harganya tidak berubah.'],
  ['Tetanggaku tidak punya HP, bagaimana?', 'Tetap bisa ikut. Pengepul mencatat nomor rumahnya saat menimbang. Kalau nanti membuat akun, nota lamanya sudah ada.'],
  ['Kalau berat atau uangnya tidak cocok?', 'Tekan "Ada yang tidak cocok" di nota. Pengelola memeriksa dengan kedua pihak dan jawabannya muncul di nota yang sama.'],
];

export default function Muka() {
  return (
    <>
      <BilahAtas foto />
      <main>
        <Cerita />
        <TigaLayar />
        <PetaMuka />
        <CobaTimbang />
        <AturSekali />
        <Lapak />
        <PaketHarga />
        <section id="tanya" aria-labelledby="judul-tanya" className="relative scroll-mt-12 overflow-hidden bg-latar px-5 py-20 sm:px-8 lg:py-32">
          <Image src={perumahan} alt="" aria-hidden="true" fill sizes="100vw" className="foto-samar object-cover" />
          <div className="relative mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <h2 id="judul-tanya" className="max-w-[10ch] text-[clamp(36px,5vw,64px)] leading-[1]">Yang sering ditanyakan</h2>
            <div className="border-t border-garis">
              {TANYA.map(([t, j]) => (
                <details key={t} name="tanya" className="lipat group border-b border-garis">
                  <summary className="flex min-h-[76px] list-none items-center justify-between gap-5 py-4 text-[20px] leading-snug font-bold transition-colors hover:text-hutan [&::-webkit-details-marker]:hidden">{t}<CaretDown weight="bold" size={20} className="shrink-0 text-hutan transition-transform duration-200 group-open:rotate-180" /></summary>
                  <p className="max-w-[60ch] pb-6 text-[17px] text-abu">{j}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <KakiSitus />
    </>
  );
}

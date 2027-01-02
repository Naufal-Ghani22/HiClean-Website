import Image from 'next/image';
import lapak from '@/public/foto/lapak.webp';

const JANJI = [
  ['Harinya tetap', 'Satu gang, satu hari, setiap minggu. Warga berhenti menumpuk barang sambil menunggu kabar.'],
  ['Harganya terpasang', 'Harga per kilogram terbaca di akun warga dan di poster gang sebelum barang ditimbang.'],
  ['Notanya tersimpan', 'Berat, harga, dan jam datang masuk ke catatan yang sama, jadi warga dan pengepul memegang angka yang sama.'],
  ['Tanpa HP tetap ikut', 'Pengepul mencatat nomor rumahnya saat menimbang, jadi tetangga yang tidak punya HP tidak tertinggal.'],
];

/** Foto lapak barang bekas yang sungguhan, memenuhi layar. */
export function Lapak() {
  return (
    <section id="lapak" aria-labelledby="judul-lapak" className="relative overflow-hidden bg-[#04201a] px-5 text-white sm:px-8">
      <div aria-hidden="true" className="foto-geser absolute inset-x-0 -top-[9vw] h-[126vw] lg:-inset-y-[12%] lg:left-[24%] lg:h-auto"><Image src={lapak} alt="" fill sizes="(min-width: 1024px) 90vw, 160vw" className="object-cover object-[52%_50%]" /></div>
      <div aria-hidden="true" className="tirai-lapak absolute inset-0" />
      <div className="relative mx-auto flex min-h-[min(100dvh,900px)] max-w-[1240px] flex-col justify-end pt-[84vw] pb-10 lg:pt-44">
        <h2 id="judul-lapak" className="max-w-[13ch] text-[clamp(38px,5vw,70px)] leading-[0.99]">Pengepul sudah lama keliling, sekarang ada jadwalnya</h2>
        <dl className="mt-12 grid gap-x-9 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">{JANJI.map(([n, i]) => <div key={n} className="border-t-2 border-kuning pt-4"><dt className="text-[21px] leading-tight font-bold">{n}</dt><dd className="mt-2 text-[16px] leading-relaxed text-white/90">{i}</dd></div>)}</dl>
        <p className="mt-10 text-[14px] text-white/85">Lapak barang bekas. Foto: DARMAS BS 9, CC BY-SA 4.0</p>
      </div>
    </section>
  );
}

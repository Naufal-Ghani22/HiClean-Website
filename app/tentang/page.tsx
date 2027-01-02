import type { Metadata } from 'next';
import { BilahAtas } from '@/komponen/muka/BilahAtas';
import { KakiSitus } from '@/komponen/muka/KakiSitus';

export const metadata: Metadata = { title: 'Tentang', description: 'Kenapa ECOVA memasang satu hari jemput yang tetap untuk setiap gang, dan bagaimana catatannya dijaga.' };

const ALASAN = [
  ['Warga tidak menunggu kabar', 'Barang bekas sering menumpuk karena tidak ada yang tahu kapan pengepul lewat. Kalau harinya tetap, orang tinggal mengeluarkan barang.'],
  ['Pengepul tidak berputar tanpa arah', 'Satu kunjungan melayani satu gang sekaligus. Tanda dari warga memberi tahu rumah mana yang perlu diketuk.'],
  ['Minggu yang kosong tetap didatangi', 'Sekali saja pengepul absen karena dianggap sepi, warga berhenti percaya pada jadwalnya. Jadi aturan ini tidak punya pengecualian.'],
];
const JAGA = [
  ['Nota hanya terbuka untuk rumahnya sendiri', 'Aturannya dipasang di basis data. Kalau ada yang mengubah alamat halaman, basis data tetap menolak.'],
  ['Jam tiba diisi server', 'Petugas menekan tombol, server yang mencatat jamnya. Tidak ada kolom untuk mengetik jam sendiri.'],
  ['Total dihitung ulang', 'Jumlah uang dicocokkan dengan berat dikali harga sebelum nota disimpan. Setelah gang ditutup, nota terkunci.'],
  ['Lokasi petugas tidak disimpan', 'Yang tercatat hanya jaraknya ke titik gang saat menekan tiba.'],
];

export default function Tentang() {
  return (
    <>
      <BilahAtas />
      <main>
        <section className="px-5 pt-16 pb-20 sm:px-8 lg:pt-24 lg:pb-28">
          <div className="mx-auto max-w-[1240px]">
            <h1 className="max-w-[17ch] text-[clamp(40px,6vw,80px)] leading-[0.98]">Satu aturan yang membuat orang percaya lagi</h1>
            <p className="mt-7 max-w-[56ch] text-[20px] leading-relaxed text-abu">Pengepul tetap datang tiap minggu, berapa pun isinya. Semua yang ada di ECOVA dibuat supaya aturan itu bisa dijalankan dan bisa dibuktikan.</p>
            <dl className="mt-14 grid gap-x-12 gap-y-9 border-t border-garis pt-10 md:grid-cols-3">{ALASAN.map(([n, i]) => <div key={n}><dt className="font-rambu text-[24px] leading-tight font-extrabold">{n}</dt><dd className="mt-3 text-[17px] text-abu">{i}</dd></div>)}</dl>
          </div>
        </section>
        <section id="keamanan" className="gradasi-hutan scroll-mt-20 px-5 py-20 text-white sm:px-8 lg:py-28">
          <div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
            <h2 className="max-w-[12ch] text-[clamp(36px,5vw,64px)] leading-[1]">Catatan yang tidak bisa diakali</h2>
            <dl>{JAGA.map(([n, i]) => <div key={n} className="border-t border-white/20 py-6 first:border-0 first:pt-0"><dt className="text-[21px] font-bold">{n}</dt><dd className="mt-1.5 max-w-[56ch] text-[17px] text-white/85">{i}</dd></div>)}</dl>
          </div>
        </section>
        <section className="bg-white px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto grid max-w-[1240px] gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
            <h2 className="text-[clamp(32px,4vw,50px)]">Siapa kami</h2>
            <p className="max-w-[56ch] text-[19px] leading-relaxed text-abu">Tim mahasiswa yang mengikuti ITC 9.0 kategori Web Development. ECOVA masih berupa purwarupa yang berjalan penuh. Nama, harga, dan berat di ruang contoh adalah karangan.</p>
          </div>
        </section>
      </main>
      <KakiSitus />
    </>
  );
}

import { ArrowsClockwise, CaretDown, Check, X } from '@phosphor-icons/react/dist/ssr';
import Image from 'next/image';
import Link from 'next/link';
import { Logo } from '@/komponen/dasar/Logo';
import { tombol } from '@/komponen/dasar/gaya';
import { Cerita } from '@/komponen/muka/Cerita';
import { Hitung } from '@/komponen/muka/Hitung';
import { mulaiContoh } from '@/lib/aksi/contoh';
import { berikutnya, tambahHari, tanggalPendek, tanggalWib } from '@/lib/waktu';
import poster from '@/public/layar/poster.webp';
import rt from '@/public/layar/rt.webp';
import timbang from '@/public/layar/timbang.webp';
import warga from '@/public/layar/warga.webp';

/** Tanggal di deret contoh mengikuti minggu berjalan. */
export const revalidate = 86_400;

const WADAH = 'mx-auto max-w-[1240px]';
const KEPWALI = 'https://jdih.surabaya.go.id/uploads/peraturan/2025kepwali3578100-3-3-3-210-436-1-2-2025.pdf';

const HADIR = ['datang', 'datang', 'datang', 'tidak', 'datang', 'diganti', 'datang', 'datang'] as const;
const RUPA = {
  datang: { kotak: 'bg-daun text-white', Ikon: Check, teks: 'Datang' },
  tidak: { kotak: 'bg-bata text-white', Ikon: X, teks: 'Tidak datang' },
  diganti: { kotak: 'bg-kuning text-kopi', Ikon: ArrowsClockwise, teks: 'Diganti Pak Rudi' },
};

function Catatan() {
  const rabu = berikutnya(tanggalWib(new Date()), 3);
  return (
    <section aria-labelledby="catatan" className="bg-white px-5 py-20 sm:px-8 lg:py-28">
      <div className={WADAH}>
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[1.25fr_1fr] lg:items-end">
          <h2 id="catatan" className="text-[clamp(34px,5vw,66px)]">Minggu yang terlewat ikut tercatat</h2>
          <p className="max-w-[46ch] text-[18px] text-abu lg:pb-2">Kalau sampai harinya habis pengepul belum menekan tiba, minggu itu terbaca &quot;Tidak datang&quot;. Warga, pengepul, dan pengelola RT melihat deret yang sama.</p>
        </div>
        <ol className="mt-12 grid grid-cols-4 gap-x-2.5 gap-y-7 sm:gap-x-4 lg:grid-cols-8" aria-label="Contoh delapan hari Rabu di Gang Melati">
          {HADIR.map((h, i) => {
            const { kotak, Ikon, teks } = RUPA[h];
            return (
              <li key={i}>
                <span className={`grid aspect-square w-full place-items-center rounded-besar max-sm:rounded-sedang ${kotak}`}><Ikon weight="bold" className="size-[38%]" aria-hidden="true" /></span>
                <b className="mt-3 block text-[15px] sm:text-[17px]">{tanggalPendek(tambahHari(rabu, (i - 8) * 7))}</b>
                <span className={`block text-[14px] leading-snug sm:text-[15px] ${h === 'tidak' ? 'font-bold text-bata' : 'text-abu'}`}>{teks}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Alasan() {
  return (
    <section aria-labelledby="alasan" className="bg-tinta px-5 py-20 text-white sm:px-8 lg:py-28">
      <div className={`${WADAH} grid grid-cols-1 gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.35fr] lg:items-center`}>
        <div>
          <h2 id="alasan" className="text-[clamp(30px,3.7vw,48px)]">Surabaya baru mencapai seperlima targetnya</h2>
          <p className="mt-5 max-w-[46ch] text-[18px] text-white/85">85,2% sampah kota ini berasal dari rumah tangga. Di dalamnya ada kardus, botol, dan logam yang masih laku dijual, asalkan ada yang datang mengambil.</p>
          <p className="mt-5 text-[15px] text-white/70">Data tahun 2024 dari <a href={KEPWALI} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-white">Keputusan Wali Kota Surabaya Nomor 100.3.3.3/210/436.1.2/2025</a></p>
        </div>
        <dl className="grid gap-8">
          {[{ n: '35,29%', t: 'Target pengurangan sampah', w: '100%', c: 'bg-white/18' }, { n: '7,43%', t: 'Yang tercapai', w: `${(7.43 / 35.29) * 100}%`, c: 'bg-pucuk' }].map((b) => (
            <div key={b.t}>
              <dt className="text-[17px] text-white/85">{b.t}</dt>
              <dd><span className="angka mt-2 mb-4 block text-[clamp(52px,7vw,96px)]">{b.n}</span><span aria-hidden="true" className={`block h-7 rounded-r-[6px] ${b.c}`} style={{ width: b.w }} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const PERAN = [
  { id: 'warga', judul: 'Warga', isi: 'Tahu hari jemputnya, menandai barang, dan menyimpan semua nota.', tombol: 'Coba jadi Mbak Sari' },
  { id: 'pengepul', judul: 'Pengepul', isi: 'Melihat rute dan rumah yang menandai. Ketik beratnya, uangnya terhitung.', tombol: 'Coba jadi Pak Slamet' },
  { id: 'pengelola', judul: 'Pengelola RT', isi: 'Mengatur hari tiap gang, menunjuk pengganti, dan mencocokkan nota.', tombol: 'Coba jadi Bu Ningsih' },
];

function Layar() {
  return (
    <section aria-labelledby="layar" className="overflow-hidden bg-latar px-5 pt-20 pb-20 sm:px-8 lg:pt-28 lg:pb-28">
      <div className={WADAH}>
        <h2 id="layar" className="max-w-[18ch] text-[clamp(34px,5vw,66px)]">Tiga peran membaca catatan yang sama</h2>
        <div className="relative mt-12 lg:mt-16 lg:pr-[250px]">
          <Image src={rt} alt="Layar pengelola RT: papan jadwal satu minggu, dengan satu pengepul yang perlu pengganti" sizes="(min-width: 1024px) 980px, 100vw" className="w-full rounded-[14px] ring-1 ring-garis sm:rounded-besar" />
          <div className="mt-6 grid grid-cols-2 gap-6 px-1.5 lg:absolute lg:px-0 lg:top-[-72px] lg:right-0 lg:mt-0 lg:flex lg:w-[470px] lg:items-start lg:gap-5">
            <Image src={timbang} alt="Layar pengepul: berat tiga jenis barang dengan total Rp17.000" sizes="(min-width: 1024px) 225px, 50vw" className="min-w-0 flex-1 rounded-[22px] ring-[6px] ring-tinta sm:rounded-[34px] sm:ring-[8px] lg:mt-36" />
            <Image src={warga} alt="Layar warga: Pak Slamet datang besok pagi, tiga kantong sudah ditandai" sizes="(min-width: 1024px) 225px, 50vw" className="min-w-0 flex-1 rounded-[22px] ring-[6px] ring-tinta sm:rounded-[34px] sm:ring-[8px]" />
          </div>
        </div>
        <form action={mulaiContoh} className="mt-12 grid gap-8 md:grid-cols-3 lg:mt-16 lg:gap-12">
          {PERAN.map((p) => (
            <div key={p.id} className="flex flex-col">
              <h3 className="text-[25px]">{p.judul}</h3>
              <p className="mt-2 mb-5 max-w-[38ch] text-[17px] text-abu">{p.isi}</p>
              <button name="peran" value={p.id} className={tombol('utama', 'sedang', 'mt-auto self-start')}>{p.tombol}</button>
            </div>
          ))}
        </form>
      </div>
    </section>
  );
}

const PERSIAPAN = [
  { judul: 'Tambah gangnya', isi: 'Tulis nama gang dan jumlah rumah. Denahnya tergambar sendiri.' },
  { judul: 'Pasang harinya', isi: 'Pilih satu hari dan jam, lalu tunjuk pengepul yang sudah biasa keliling di situ.' },
  { judul: 'Tempel posternya', isi: 'Warga memindai kode di mulut gang dan langsung terdaftar di gang yang benar.' },
];

function UntukRt() {
  return (
    <section id="rt" aria-labelledby="judul-rt" className="scroll-mt-4 bg-white px-5 py-20 sm:px-8 lg:py-28">
      <div className={`${WADAH} grid grid-cols-1 gap-x-24 gap-y-12 lg:grid-cols-[1.2fr_1fr] lg:items-center`}>
        <div>
          <h2 id="judul-rt" className="max-w-[14ch] text-[clamp(34px,5vw,66px)]">Pengurus RT cukup menyiapkan sekali</h2>
          <ol className="mt-10 grid gap-7">
            {PERSIAPAN.map((l, i) => (
              <li key={l.judul} className="grid grid-cols-[auto_1fr] gap-5">
                <span className="angka grid size-13 place-items-center rounded-sedang bg-embun pt-1 text-[24px] text-hutan">{i + 1}</span>
                <span><h3 className="pt-1 text-[24px]">{l.judul}</h3><p className="mt-1.5 max-w-[46ch] text-[17px] text-abu">{l.isi}</p></span>
              </li>
            ))}
          </ol>
          <Link href="/daftar/rt" className={tombol('utama', 'besar', 'mt-10')}>Daftarkan RT-mu</Link>
        </div>
        <Image src={poster} alt="Poster Gang Melati: setiap Rabu pukul 07.00, daftar harga, dan kode QR pendaftaran" sizes="(min-width: 1024px) 460px, 90vw" className="mx-auto w-full max-w-[460px] rounded-[12px] shadow-[0_30px_60px_-20px_rgb(4_40_27/0.35)]" />
      </div>
    </section>
  );
}

const TANYA = [
  ['Pengepulnya dari mana?', 'Dari pengepul yang sudah biasa keliling di wilayahmu. Pengurus RT yang mendaftarkannya, jadi warga tahu siapa yang datang.'],
  ['Kalau minggu ini tidak ada barang?', 'Tidak perlu melakukan apa pun. Kamu boleh menekan "Minggu ini kosong" supaya rumahmu tidak dicari, dan pengepul tetap lewat.'],
  ['Kalau pengepulnya sakit?', 'Ia memberi tahu lewat aplikasi, lalu pengelola RT menunjuk pengganti untuk hari itu. Harganya tetap memakai harga pengepul gangmu.'],
  ['Tetanggaku tidak pakai HP. Bisa ikut?', 'Bisa. Pengepul mencatat nomor rumah dan namanya waktu menimbang. Kalau suatu hari ia mendaftar, nota lamanya ikut masuk ke akunnya.'],
  ['Kalau beratnya terasa tidak cocok?', 'Buka notanya dan tekan "Ada yang tidak cocok". Pengelola RT mencocokkan dengan pengepul, lalu jawabannya muncul di nota itu.'],
  ['Siapa yang bisa melihat notaku?', 'Kamu, pengepul yang menimbang, dan pengelola RT. Tetangga hanya melihat berapa rumah yang sudah menandai.'],
];

function Tanya() {
  return (
    <section id="tanya" aria-labelledby="judul-tanya" className="scroll-mt-4 bg-latar px-5 py-20 sm:px-8 lg:py-28">
      <div className={`${WADAH} grid grid-cols-1 gap-x-20 gap-y-8 lg:grid-cols-[1fr_1.6fr]`}>
        <h2 id="judul-tanya" className="text-[clamp(32px,4.2vw,54px)]">Yang biasa ditanyakan warga</h2>
        <div className="rounded-besar bg-white px-5 sm:px-8">
          {TANYA.map(([t, j]) => (
            <details key={t} name="tanya" className="group border-b border-garis last:border-0">
              <summary className="flex min-h-[76px] list-none items-center justify-between gap-5 py-4 text-[19px] font-bold [&::-webkit-details-marker]:hidden">{t}<CaretDown weight="bold" size={20} className="shrink-0 text-hutan transition-transform group-open:rotate-180" /></summary>
              <p className="max-w-[62ch] pb-6 text-[17px] text-abu">{j}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Penutup() {
  return (
    <footer className="bg-hutan px-5 pt-20 pb-8 text-white sm:px-8 lg:pt-28">
      <div className={WADAH}>
        <h2 className="max-w-[15ch] text-[clamp(40px,7vw,96px)] leading-[0.98]">Pilih satu hari untuk gangmu</h2>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/coba" className={tombol('aksi')}>Coba tanpa daftar</Link>
          <Link href="/daftar" className={tombol('terang')}>Daftar dengan kode gang</Link>
        </div>
        <div className="mt-24 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-t border-white/20 pt-7">
          <Logo putih className="h-10" />
          <p className="max-w-[62ch] text-[15px] text-white/80">Karya untuk ITC 9.0 Web Development. Nama orang, harga, dan berat di halaman ini serta di ruang contoh adalah karangan.</p>
        </div>
      </div>
    </footer>
  );
}

export default function Muka() {
  return (
    <>
      <main>
        <Cerita />
        <Catatan />
        <Alasan />
        <Layar />
        <Hitung />
        <UntukRt />
        <Tanya />
      </main>
      <Penutup />
    </>
  );
}

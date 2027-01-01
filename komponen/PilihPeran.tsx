import Link from 'next/link';
import { Logo } from './dasar/Logo';
import { TombolPeran } from './TombolPeran';

const PILIHAN = [
  { peran: 'warga', nama: 'Mbak Sari', sebagai: 'Warga', isi: 'Menandai barang dan menerima nota.' },
  { peran: 'pengepul', nama: 'Pak Slamet', sebagai: 'Pengepul', isi: 'Mendatangi gang, menimbang, dan membayar.' },
  { peran: 'pengelola', nama: 'Bu Ningsih', sebagai: 'Pengelola RT', isi: 'Mengatur jadwal dan melihat hasilnya.' },
];

export function PilihPeran({ aksi, judul, keterangan, kabar }: { aksi: (f: FormData) => Promise<void>; judul: string; keterangan: string; kabar?: string }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1080px] flex-col px-5 py-7 sm:px-8">
      <Link href="/" className="self-start"><Logo className="h-9" /></Link>
      <div className="my-auto py-12">
        {kabar && <p role="status" className="mb-6 inline-block rounded-sedang bg-kuning-muda px-4 py-3 font-semibold text-kopi">{kabar}</p>}
        <h1 className="max-w-[16ch] text-[clamp(38px,6vw,64px)]">{judul}</h1>
        <p className="mt-4 max-w-[56ch] text-[18px] text-abu">{keterangan}</p>
        <form action={aksi} className="mt-10 grid gap-3 md:grid-cols-3">
          {PILIHAN.map((p) => <TombolPeran key={p.peran} {...p} />)}
        </form>
      </div>
      <p className="text-[15px] text-abu">Nama, harga, dan berat di ruang contoh adalah karangan.</p>
    </main>
  );
}

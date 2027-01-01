import Link from 'next/link';
import { tombol } from '@/komponen/dasar/gaya';

export const metadata = { title: 'Halaman tidak ada' };

export default function TidakAda() {
  return (
    <main className="grid min-h-dvh place-items-center bg-hutan px-6 text-white">
      <div className="max-w-[560px]">
        <span className="plang plang-terang text-[clamp(30px,8vw,52px)]">Gang buntu</span>
        <h1 className="mt-8 text-[clamp(30px,5vw,44px)]">Halaman ini tidak ada</h1>
        <p className="mt-3 text-[18px] text-white/85">Mungkin alamatnya salah ketik, atau isinya sudah dipindah.</p>
        <Link href="/" className={tombol('aksi', 'besar', 'mt-8')}>Kembali ke halaman muka</Link>
      </div>
    </main>
  );
}

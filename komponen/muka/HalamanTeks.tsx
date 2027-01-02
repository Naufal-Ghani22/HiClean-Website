import { BilahAtas } from './BilahAtas';
import { KakiSitus } from './KakiSitus';

/** Halaman yang isinya hanya tulisan, misalnya privasi dan ketentuan. */
export function HalamanTeks({ judul, pembaruan, bagian }: { judul: string; pembaruan: string; bagian: [string, string][] }) {
  return (
    <>
      <BilahAtas />
      <main className="bg-white px-5 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-[760px]">
          <h1 className="text-[clamp(38px,5.4vw,64px)]">{judul}</h1>
          <p className="mt-3 text-abu">Diperbarui {pembaruan}</p>
          <div className="mt-11 grid gap-9">{bagian.map(([n, i]) => <section key={n}><h2 className="text-[25px]">{n}</h2><p className="mt-2 text-[18px] leading-relaxed text-abu">{i}</p></section>)}</div>
        </div>
      </main>
      <KakiSitus ajakan={false} />
    </>
  );
}

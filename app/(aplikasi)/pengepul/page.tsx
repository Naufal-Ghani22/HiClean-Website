import { ArrowRight, CaretRight, Check, Truck } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArenaRute } from '@/komponen/arena/ArenaRute';
import { KARTU, lencana, tombol } from '@/komponen/dasar/gaya';
import { Bagian, KepalaHalaman, Kosong } from '@/komponen/dasar/Halaman';
import { Kepastian } from '@/komponen/pengepul/Kepastian';
import { TombolTiba } from '@/komponen/pengepul/TombolTiba';
import { rupiah } from '@/lib/angka';
import { arenaHari } from '@/lib/data/arena';
import { ruteDepan, type PerhentianRute } from '@/lib/data/pengepul';
import { bacaStatus } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { awalBesar, hariTanggal, jamIndo, sebutHari } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Jemput' };

const isiGang = (k: PerhentianRute) => (k.rumah ? `${k.rumah} rumah, ${k.kantong} kantong` : 'Tetap lewat, belum ada tanda');

export default async function Jemput() {
  const p = await wajib('pengepul');
  const semua = await ruteDepan(p);
  const hari = [...new Set(semua.map((k) => k.tanggal))];
  const utama = hari[0];
  if (!utama) return <div className="max-w-[720px]"><Kosong ikon={<Truck weight="fill" size={32} />} judul="Belum ada jadwal">Pengelola belum memasang gang untukmu. Begitu dipasang, rutenya muncul di sini.</Kosong></div>;

  const rute = semua.filter((k) => k.tanggal === utama);
  const nanti = hari.slice(1).map((t) => ({ tanggal: t, isi: semua.filter((k) => k.tanggal === t) }));
  const hariIni = utama === p.hariIni;
  const aktif = rute.filter((k) => !k.berhalangan_pada);
  const di = aktif.find((k) => bacaStatus(k, p.sekarang) === 'tiba');
  const berikut = di ?? aktif.find((k) => !k.selesai_pada);
  const tuntas = hariIni && !berikut && aktif.length > 0;
  const rumah = rute.reduce((a, k) => a + k.rumah, 0);
  const kantong = rute.reduce((a, k) => a + k.kantong, 0);
  const uang = rute.reduce((a, k) => a + k.rupiah, 0);
  const ditimbang = rute.reduce((a, k) => a + k.sudah, 0);
  const belumBerangkat = rute.every((k) => !k.tiba_pada);
  const arena = await arenaHari(p, utama, (id) => `/pengepul/gang/${id}`);

  return (
    <div>
      <KepalaHalaman judul={`${awalBesar(sebutHari(utama, p.hariIni))}, ${rute.length} gang`} keterangan={rumah ? `${rumah} rumah menandai, ${kantong} kantong` : 'Belum ada yang menandai. Gangnya tetap kamu datangi.'} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-8">
        <div className="grid gap-6">
          <section className="gradasi-hutan rounded-besar p-6 text-white sm:p-7">
            {tuntas ? (
              <>
                <h2 className="text-[27px]">Semua gang selesai</h2>
                <p className="mt-1.5 text-white/85">{ditimbang} rumah ditimbang, dibayar {rupiah(uang)}.</p>
                <Link href="/pengepul/rekap" className={tombol('aksi', 'besar', 'mt-5 w-full')}>Lihat rekap</Link>
              </>
            ) : hariIni && berikut ? (
              <>
                <p className="font-semibold text-white/85">{di ? 'Kamu sedang di' : `Berikutnya, ${jamIndo(berikut.jam)}`}</p>
                <h2 className="mt-1.5 text-[clamp(30px,8vw,38px)]">{berikut.gang}</h2>
                <p className="mt-1.5 text-[17px] text-white/85">{di ? `${di.sudah} rumah sudah ditimbang` : isiGang(berikut)}</p>
                <div className="mt-5">{di ? <Link href={`/pengepul/gang/${di.id}`} className={tombol('aksi', 'besar', 'w-full')}>Lanjut menimbang</Link> : <TombolTiba id={berikut.id} gang={berikut.gang} pakaiLokasi={berikut.berlokasi} rupa="aksi" />}</div>
              </>
            ) : (
              <>
                <h2 className="text-[27px]">{rute.length > 1 ? `Mulai ${jamIndo(rute[0]!.jam)} di ${rute[0]!.gang}` : `${rute[0]!.gang}, ${jamIndo(rute[0]!.jam)}`}</h2>
                <p className="mt-1.5 mb-5 text-white/85">{hariTanggal(utama)}</p>
              </>
            )}
            {belumBerangkat && <div className={hariIni && berikut ? 'mt-2.5' : ''}><Kepastian hariIni={!!(hariIni && berikut)} gang={rute.map((k) => ({ id: k.id, nama: k.gang, pasti: !!k.konfirmasi_pada, halangan: k.berhalangan_pada ? k.alasan || 'Tanpa keterangan' : null }))} /></div>}
          </section>

          <ol className={`${KARTU} px-3 py-2 sm:px-4`}>
            {rute.map((k, i) => {
              const s = bacaStatus(k, p.sekarang);
              const beres = s === 'selesai';
              return (
                <li key={k.id} className="relative">
                  {i < rute.length - 1 && <span aria-hidden="true" className={`absolute top-[58px] bottom-[-18px] left-[31px] w-[3px] rounded-full ${beres ? 'bg-daun' : 'bg-garis'}`} />}
                  <Link href={`/pengepul/gang/${k.id}`} className="group relative flex min-h-[76px] items-center gap-4 rounded-sedang px-3 py-3 transition-colors hover:bg-latar">
                    <span className={`angka relative grid size-10 shrink-0 place-items-center rounded-full pt-1 text-[18px] ${beres ? 'bg-daun text-tinta' : k.id === berikut?.id && hariIni ? 'bg-kuning text-kopi' : 'bg-embun text-hutan'}`}>{beres ? <Check weight="bold" size={18} className="-mt-1" /> : i + 1}</span>
                    <span className="min-w-0 flex-1"><b className="block text-[18px] leading-tight">{k.gang}</b><span className="text-abu">{beres ? `${k.sudah} rumah, ${rupiah(k.rupiah)}` : isiGang(k)}</span></span>
                    {k.berhalangan_pada && !k.tiba_pada ? <span className={lencana('perhatian')}>Berhalangan</span> : s === 'tiba' ? <span className={lencana('baik')}>Sedang di sini</span> : <b className="angka pt-1 text-[18px] text-abu">{jamIndo(k.jam)}</b>}
                    <CaretRight weight="bold" size={18} className="maju shrink-0 text-abu" />
                  </Link>
                </li>
              );
            })}
          </ol>

          {nanti.length > 0 && (
            <Bagian judul="Setelah itu">
              <ul className={`${KARTU} divide-y divide-garis px-5 sm:px-7`}>
                {nanti.map((n) => <li key={n.tanggal} className="flex items-center justify-between gap-4 py-4"><b>{hariTanggal(n.tanggal)}</b><span className="text-right text-abu">{n.isi.map((k) => k.gang.replace(/^Gang /, '')).join(', ')}</span></li>)}
              </ul>
            </Bagian>
          )}
        </div>

        <div className="grid gap-3 lg:sticky lg:top-[calc(var(--bilah)+32px)]">
          <ArenaRute {...arena} tinggi="h-[300px] sm:h-[460px]" kartu={false} keterangan={`Denah rute: ${rute.map((k) => `${k.gang} pukul ${jamIndo(k.jam)}`).join(', ')}.`} />
          <Link href={hariIni ? '/pengepul/rute' : `/pengepul/rute?hari=${utama}`} className={tombol('lembut')}>Buka peta penuh<ArrowRight weight="bold" size={18} className="maju" /></Link>
        </div>
      </div>
    </div>
  );
}

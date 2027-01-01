import { CaretRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IkonBarang } from '@/komponen/dasar/IkonBarang';
import { KARTU, tombol } from '@/komponen/dasar/gaya';
import { Denah, type RumahDenah } from '@/komponen/Denah';
import { DeretHadir, bacaHadir } from '@/komponen/Status';
import { TandaiBarang } from '@/komponen/warga/TandaiBarang';
import { angka, rupiah } from '@/lib/angka';
import { berandaWarga } from '@/lib/data/warga';
import type { Kunjungan } from '@/lib/data/umum';
import { bacaStatus, masihBisaMenandai, type StatusKunjungan } from '@/lib/kunjungan';
import { wajib } from '@/lib/sesi';
import { awalBesar, bagianHari, hariTanggal, jamIndo, NAMA_HARI, hariKe, sebutHari, selisihHari, tambahHari, tanggalIndo } from '@/lib/waktu';

export const metadata: Metadata = { title: 'Jadwal jemput' };

function JudulKunjungan({ k, s, hariIni }: { k: Kunjungan; s: StatusKunjungan; hariIni: string }) {
  const orang = <span className="whitespace-nowrap">{k.pengepul}</span>;
  if (s === 'tiba') return <>{orang} sudah di {k.gang}</>;
  if (s === 'selesai') return <>{orang} sudah lewat hari ini</>;
  const sebut = sebutHari(k.tanggal, hariIni);
  return <>{awalBesar(sebut)}{sebut !== 'hari ini' && ` ${bagianHari(k.jam)}`}, <span className="inline-block">{k.pengepul} datang</span></>;
}

export default async function BerandaWarga() {
  const p = await wajib('warga');
  const { depan, riwayat, harga, tanda, menandai, jumlahRumah, nota, notaHariIni } = await berandaWarga(p);
  const status = depan ? bacaStatus(depan, p.sekarang) : null;
  const bisa = depan ? masihBisaMenandai(depan.tanggal, p.sekarang) : false;
  const datang = riwayat.filter((k) => bacaHadir(k) !== 'tidak').length;
  const saya: RumahDenah = { no: p.no_rumah!, saya: true, status: notaHariIni ? 'selesai' : tanda?.kantong ? 'menandai' : 'terdaftar', kantong: tanda?.kantong };
  const malamBatas = depan && selisihHari(p.hariIni, depan.tanggal) === 1 ? 'malam ini' : depan ? NAMA_HARI[hariKe(tambahHari(depan.tanggal, -1))] : '';

  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-9 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,1fr)] lg:items-start">
      <section aria-label="Jemputan berikutnya" className="overflow-hidden rounded-[28px] bg-hutan p-5 text-white sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <span className="plang plang-terang text-[15px] sm:text-[17px]">{p.nama_gang}</span>
          <span className="pt-1.5 font-semibold text-white/80">Rumah No. {p.no_rumah}</span>
        </div>
        {depan && status ? (
          <>
            <h1 className="mt-7 max-w-[15ch] text-[clamp(34px,5.4vw,54px)]"><JudulKunjungan k={depan} s={status} hariIni={p.hariIni} /></h1>
            <p className="mt-3 text-[18px] text-white/85">
              {status === 'tiba' ? `Tiba pukul ${jamIndo(depan.tiba_pada!)}` : status === 'selesai' ? `Pukul ${jamIndo(depan.tiba_pada!)}` : `${hariTanggal(depan.tanggal)} | ${jamIndo(depan.jam)}`}
            </p>
            {depan.berhalangan_pada && !depan.tiba_pada && <p className="mt-4 rounded-sedang bg-kuning px-4 py-3 font-semibold text-kopi">{depan.pengepul} berhalangan. Pengelola RT sedang mencari pengganti.</p>}
            {depan.diganti && <p className="mt-4 rounded-sedang bg-rimba/70 px-4 py-3 font-semibold">{depan.pengepul} menggantikan {depan.pengepul_tetap} minggu ini.</p>}
            <div className="mt-7 mb-6">
              <Denah jumlah={jumlahRumah} rumah={[saya]} status={status} latar="gelap" keterangan={`Denah ${p.nama_gang}, rumahmu nomor ${p.no_rumah}`} />
              <p className="mt-2 text-white/80">{menandai ? `${menandai} rumah di gang ini sudah menandai` : 'Belum ada yang menandai, pengepul tetap lewat'}</p>
            </div>
            {notaHariIni ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-besar bg-rimba/70 p-5">
                <p><span className="angka block text-[38px]">{rupiah(notaHariIni.total)}</span><span className="text-white/80">Sudah dibayar tunai</span></p>
                <Link href={`/warga/nota/${notaHariIni.id}`} className={tombol('aksi')}>Buka nota</Link>
              </div>
            ) : status === 'selesai' ? (
              <p className="text-white/85">Belum ada barang dari rumahmu hari ini. Jemputan berikutnya {hariTanggal(tambahHari(depan.tanggal, 7))}.</p>
            ) : (
              <TandaiBarang kunjungan={depan.id} tanda={tanda} harga={harga} bisa={bisa} batas={`${malamBatas} pukul 20.00`} pengepul={depan.pengepul} sebutHari={awalBesar(sebutHari(depan.tanggal, p.hariIni))} />
            )}
          </>
        ) : (
          <>
            <h1 className="mt-7 max-w-[16ch] text-[clamp(32px,5vw,48px)]">Hari jemput gangmu belum dipasang</h1>
            <p className="mt-3 max-w-[44ch] text-[18px] text-white/85">Pengelola RT sedang menyiapkan jadwalnya. Begitu dipasang, harinya muncul di sini.</p>
          </>
        )}
      </section>

      <div className="grid min-w-0 gap-9">
        <section>
          <div className="mb-3.5 flex items-baseline justify-between gap-3">
            <h2 className="text-[23px]">{riwayat.length ? `Datang ${datang} dari ${riwayat.length} ${depan ? NAMA_HARI[hariKe(depan.tanggal)] : 'kunjungan'}` : 'Riwayat kedatangan'}</h2>
            <Link href="/warga/riwayat" className="-m-2 inline-flex items-center p-2 font-bold text-hutan hover:underline">Lihat</Link>
          </div>
          <div className={`${KARTU} p-4 sm:p-5`}>
            {riwayat.length ? <DeretHadir riwayat={riwayat} sekarang={p.sekarang} /> : <p className="text-abu">Setiap kedatangan tercatat di sini mulai jemputan pertama.</p>}
          </div>
        </section>

        <section>
          <h2 className="mb-3.5 text-[23px]">Harga per kg</h2>
          {harga.length ? (
            <ul className={`${KARTU} divide-y divide-garis px-5`}>
              {harga.map((h) => (
                <li key={h.id} className="flex items-center gap-3.5 py-3">
                  <IkonBarang ikon={h.ikon} className="size-10" /><span className="flex-1 font-semibold">{h.nama}</span><span className="angka pt-1 text-[21px]">{rupiah(h.per_kg!)}</span>
                </li>
              ))}
            </ul>
          ) : <p className={`${KARTU} p-5 text-abu`}>Pengepul gangmu belum mengisi harga.</p>}
        </section>

        {nota.length > 0 && (
          <section>
            <h2 className="mb-3.5 text-[23px]">Nota terakhir</h2>
            <Link href={`/warga/nota/${nota[0]!.id}`} className={`${KARTU} flex items-center gap-4 p-5 transition-colors hover:bg-embun`}>
              <span className="flex-1"><b className="angka block text-[27px]">{rupiah(nota[0]!.total)}</b><span className="text-abu">{tanggalIndo(nota[0]!.tanggal)} | {angka(nota[0]!.berat)} kg</span></span>
              <CaretRight weight="bold" size={20} className="text-hutan" />
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}

'use client';
import { CheckCircle, Copy, MapPin, Plus, Printer, QrCode, WhatsappLogo } from '@phosphor-icons/react';
import { useActionState, useEffect, useState, useTransition, type ReactNode } from 'react';
import { pakaiKas, simpanJadwal, simpanTitik, tambahGang } from '@/lib/aksi/rt';
import { rupiah } from '@/lib/angka';
import type { BahanGang } from '@/lib/data/rt';
import { tautanPeta } from '@/lib/jarak';
import { HARI_PENDEK, NAMA_HARI, tanggalPendek, tanggalWib } from '@/lib/waktu';
import { ISIAN, tombol } from '../dasar/gaya';
import { Isian, PesanGagal, TombolKirim } from '../dasar/Isian';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

type Tab = 'bagikan' | 'jadwal' | 'titik' | 'kas';
const TAB: [Tab, string][] = [['bagikan', 'Bagikan'], ['jadwal', 'Jadwal'], ['titik', 'Titik'], ['kas', 'Kas']];

export function AturGang({ g, className, children }: { g: BahanGang; className: string; children: ReactNode }) {
  const [buka, setBuka] = useState(false);
  const [tab, setTab] = useState<Tab>(g.hari ? 'bagikan' : 'jadwal');
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={className}><span className="sr-only">Atur </span>{children}</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul={g.nama}>
        <div role="tablist" aria-label="Pengaturan gang" className="mb-6 grid grid-cols-4 gap-1 rounded-sedang bg-latar p-1">
          {TAB.map(([id, nama]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-11 rounded-[12px] text-[15px] font-bold transition-colors ${tab === id ? 'bg-hutan text-white' : 'text-abu hover:text-tinta'}`}>{nama}</button>)}
        </div>
        {tab === 'jadwal' ? <FormJadwal g={g} selesai={() => setBuka(false)} /> : tab === 'titik' ? <Titik g={g} /> : tab === 'kas' ? <Kas g={g} /> : <Bagikan g={g} />}
      </Lembar>
    </>
  );
}

function FormJadwal({ g, selesai }: { g: BahanGang; selesai: () => void }) {
  const [hasil, kirim] = useActionState(simpanJadwal, null);
  const kabari = useKabar();
  useEffect(() => { if (hasil?.ok) { kabari(hasil.pesan ?? 'Jadwal tersimpan'); selesai(); } }, [hasil]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!g.petugas.length) return <p className="rounded-sedang bg-kuning-muda p-5">Daftarkan pengepul dulu di halaman <a href="/rt/petugas" className="font-bold underline">Petugas</a>, lalu kembali ke sini.</p>;
  return (
    <form action={kirim} className="grid gap-6">
      <input type="hidden" name="gang" value={g.id} />
      <fieldset>
        <legend className="mb-2 font-bold">Hari jemput setiap minggu</legend>
        <div className="grid grid-cols-7 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((h) => (
            <label key={h} className="grid min-h-14 cursor-pointer place-items-center rounded-[13px] bg-latar text-[15px] font-bold transition-colors hover:bg-embun has-checked:bg-hutan has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-daun">
              <input type="radio" name="hari" value={h} defaultChecked={(g.hari ?? 3) === h} className="sr-only" aria-label={NAMA_HARI[h]} />{HARI_PENDEK[h]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block font-bold">Jam</span><input type="time" name="jam" defaultValue={g.jam?.slice(0, 5) ?? '07:00'} required className={ISIAN} /></label>
        <label className="block"><span className="mb-1.5 block font-bold">Pengepul tetap</span><select name="pengepul" defaultValue={g.pengepul_id ?? g.petugas[0]!.id} className={ISIAN}>{g.petugas.map((x) => <option key={x.id} value={x.id}>{x.nama}</option>)}</select></label>
      </div>
      <p className="text-abu">Jemputan berikutnya ikut menyesuaikan. Riwayat yang sudah lewat tidak berubah.</p>
      <PesanGagal hasil={hasil} />
      <TombolKirim>Simpan jadwal</TombolKirim>
    </form>
  );
}

function Bagikan({ g }: { g: BahanGang }) {
  const [disalin, setDisalin] = useState(false);
  const salin = async () => {
    await navigator.clipboard.writeText(g.pengingat!);
    setDisalin(true);
    setTimeout(() => setDisalin(false), 2600);
  };
  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="flex items-center justify-between gap-4 rounded-besar bg-embun px-5 py-4">
        <span className="font-semibold">Kode gang untuk warga</span><b className="angka pt-1 text-[24px] tracking-[0.04em] select-all">{g.kode}</b>
      </div>
      {g.pengingat ? (
        <>
          <pre tabIndex={0} aria-label="Teks pengingat" className="font-sans max-h-[240px] overflow-auto rounded-besar bg-latar p-5 text-[15px] leading-relaxed whitespace-pre-wrap">{g.pengingat.replaceAll('*', '')}</pre>
          <div className="grid gap-2.5">
            <button type="button" onClick={salin} className={tombol('utama')}>{disalin ? <CheckCircle weight="fill" size={22} /> : <Copy weight="fill" size={22} />}{disalin ? 'Tersalin, tinggal tempel' : 'Salin pengingat untuk grup WA'}</button>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <a href={`https://wa.me/?text=${encodeURIComponent(g.pengingat)}`} target="_blank" rel="noreferrer" className={tombol('lembut', 'sedang')}><WhatsappLogo weight="fill" size={20} /> Buka WA</a>
              <a href={`/poster/${g.id}`} target="_blank" rel="noreferrer" className={tombol('lembut', 'sedang')}><Printer weight="fill" size={20} /> Poster gang</a>
              <a href={`/stiker/${g.id}`} target="_blank" rel="noreferrer" className={tombol('lembut', 'sedang', 'max-sm:col-span-2')}><QrCode weight="fill" size={20} /> Stiker rumah</a>
            </div>
          </div>
        </>
      ) : <p className="rounded-sedang bg-kuning-muda p-5">Pasang jadwal tetapnya dulu. Setelah itu teks pengingat dan poster gang bisa dibagikan.</p>}
    </div>
  );
}

/** Titik dipakai dua hal: tautan navigasi untuk petugas, dan jarak saat ia menekan tiba. */
function Titik({ g }: { g: BahanGang }) {
  const [jalan, mulai] = useTransition();
  const [pesan, setPesan] = useState('');
  const kabari = useKabar();
  const peta = tautanPeta(g);
  const kirim = (lokasi: { lat: number; lng: number } | null) => mulai(async () => { const h = await simpanTitik(g.id, lokasi); if (h.pesan) kabari(h.pesan, h.ok); });
  const ambil = () => {
    setPesan('');
    if (!navigator.geolocation) return setPesan('Peramban ini tidak bisa membaca lokasi.');
    navigator.geolocation.getCurrentPosition((l) => kirim({ lat: l.coords.latitude, lng: l.coords.longitude }), () => setPesan('Lokasinya belum terbaca. Izinkan akses lokasi, lalu coba lagi.'), { enableHighAccuracy: true, timeout: 12_000 });
  };
  return (
    <div className="grid gap-5">
      <p className="text-[17px]">{peta ? 'Titik gang sudah tersimpan. Petugas bisa membuka navigasinya dari halaman Rute.' : 'Berdiri di mulut gang, lalu tekan tombol di bawah. Petugas jadi bisa membuka navigasinya.'}</p>
      {peta && <a href={peta} target="_blank" rel="noreferrer" className={tombol('lembut')}>Lihat di Google Maps</a>}
      {pesan && <p role="alert" className="rounded-sedang bg-bata-muda px-4 py-3 font-semibold text-bata">{pesan}</p>}
      <button type="button" disabled={jalan} onClick={ambil} className={tombol('utama')}><MapPin weight="fill" size={22} />{jalan ? 'Menyimpan' : peta ? 'Ganti dengan lokasiku sekarang' : 'Simpan lokasiku sekarang'}</button>
      {peta && <button type="button" disabled={jalan} onClick={() => kirim(null)} className={tombol('polos', 'sedang')}>Hapus titik</button>}
    </div>
  );
}

function Kas({ g }: { g: BahanGang }) {
  const [hasil, kirim] = useActionState(pakaiKas, null);
  const kabari = useKabar();
  useEffect(() => { if (hasil?.ok && hasil.pesan) kabari(hasil.pesan); }, [hasil]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-6">
      <div className="gradasi-hutan rounded-besar px-6 py-5 text-white"><p className="text-white/85">Saldo kas</p><p className="angka mt-2 text-[42px]">{rupiah(g.saldo)}</p></div>
      {g.saldo > 0 && (
        <form action={kirim} className="grid gap-4">
          <input type="hidden" name="gang" value={g.id} />
          <Isian label="Dipakai untuk" name="keperluan" placeholder="Lampu mulut gang" hasil={hasil} required />
          <Isian label="Jumlah" name="jumlah" type="number" inputMode="numeric" min={500} placeholder="25000" hasil={hasil} required />
          <PesanGagal hasil={hasil} kolom={['keperluan', 'jumlah']} />
          <TombolKirim>Catat pengeluaran</TombolKirim>
        </form>
      )}
      {g.kas.length ? (
        <ul className="divide-y divide-garis">{g.kas.slice(0, 12).map((c) => <li key={c.id} className="flex items-center justify-between gap-4 py-3.5"><span className="min-w-0"><b className="block">{c.jumlah < 0 ? c.keperluan : `${c.warga}, No. ${c.no_rumah}`}</b><span className="text-[15px] text-abu">{c.diterima_pada ? tanggalPendek(tanggalWib(c.diterima_pada)) : 'Belum kamu terima'}</span></span><b className={`angka pt-1 text-[20px] whitespace-nowrap ${c.jumlah < 0 ? 'text-abu' : ''}`}>{c.jumlah < 0 ? '-' : '+'}{rupiah(Math.abs(c.jumlah))}</b></li>)}</ul>
      ) : <p className="text-abu">Kas terisi saat warga menyisihkan hasil notanya. Setelah uangnya kamu terima, catatannya muncul di sini.</p>}
    </div>
  );
}

export function TambahGang() {
  const [buka, setBuka] = useState(false);
  const [hasil, kirim] = useActionState(tambahGang, null);
  const kabari = useKabar();
  useEffect(() => { if (hasil?.ok) { kabari(hasil.pesan ?? 'Gang ditambahkan'); setBuka(false); } }, [hasil]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={tombol('utama', 'sedang')}><Plus weight="bold" size={18} /> Tambah gang</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Gang baru">
        <form action={kirim} className="grid gap-4">
          <Isian label="Nama gang" name="nama" placeholder="Gang Cempaka" hasil={hasil} required />
          <Isian label="Jumlah rumah" name="jumlah_rumah" type="number" inputMode="numeric" min={2} max={60} placeholder="14" bantu="Dipakai untuk menggambar denah gang" hasil={hasil} required />
          <PesanGagal hasil={hasil} kolom={['nama', 'jumlah_rumah']} />
          <TombolKirim>Tambah gang</TombolKirim>
        </form>
      </Lembar>
    </>
  );
}

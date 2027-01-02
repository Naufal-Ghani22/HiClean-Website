'use client';
import { Camera, CaretDown, Minus, Plus } from '@phosphor-icons/react';
import { useState, useTransition } from 'react';
import type { Hasil } from '@/lib/aksi/hasil';
import { batalkanTanda, tandai } from '@/lib/aksi/warga';
import type { Harga } from '@/lib/data/umum';
import type { Tanda } from '@/lib/data/warga';
import { jenisDariSuara, kantongDariSuara } from '@/lib/suara';
import { ISIAN, tombol } from '../dasar/gaya';
import { IkonBarang } from '../dasar/IkonBarang';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';
import { TombolSuara } from '../dasar/Suara';

const MAKS = 20;

/** Dipakai di atas latar hijau tua. Tombol kuning adalah satu-satunya ajakan di layar itu. */
export function TandaiBarang({ kunjungan, tanda, harga, bisa, batas, pengepul, jumlahRumah, noRumah, foto }: {
  kunjungan: string; tanda: Tanda | null; harga: Harga[]; bisa: boolean; batas: string; pengepul: string; jumlahRumah: number; noRumah: number; foto: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const [kantong, setKantong] = useState(1);
  const [jenis, setJenis] = useState<string[]>([]);
  const [bantu, setBantu] = useState(false);
  const [titip, setTitip] = useState('');
  const [catatan, setCatatan] = useState('');
  const [salah, setSalah] = useState<string | null>(null);
  const [memindai, setMemindai] = useState(false);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();

  const kirim = (aksi: () => Promise<Hasil>) => mulai(async () => {
    const h = await aksi();
    if (h.ok) setBuka(false);
    if (!h.ok && h.salah === 'titip') setSalah(h.pesan);
    else if (h.pesan) kabari(h.pesan, h.ok);
  });
  const isi = () => {
    setKantong(tanda?.kantong || 1); setJenis(tanda?.jenis ?? []); setBantu(tanda?.bantu ?? false);
    setTitip(tanda?.titip ? String(tanda.titip) : ''); setCatatan(tanda?.catatan ?? ''); setSalah(null); setBuka(true);
  };
  const pilih = (id: string) => setJenis((j) => (j.includes(id) ? j.filter((x) => x !== id) : [...j, id]));
  const dariSuara = (teks: string) => {
    const k = kantongDariSuara(teks); const j = jenisDariSuara(teks, harga);
    if (k) setKantong(k);
    if (j.length) setJenis(j);
    if (!k && !j.length) kabari('Belum tertangkap. Coba sebut jumlah kantong dan isinya.', false);
  };
  const dariFoto = async (f: File | undefined) => {
    if (!f) return;
    setMemindai(true);
    try {
      const gambar = await kecilkan(f);
      const r = await fetch('/api/deteksi-material', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gambar }) });
      const d = (await r.json()) as { jenis?: string[]; kantong?: number; pesan?: string };
      if (!r.ok || !d.jenis?.length) kabari(d.pesan ?? 'Barangnya belum terbaca. Pilih sendiri di bawah.', false);
      else { setJenis(d.jenis); if (d.kantong) setKantong(d.kantong); kabari('Terisi dari foto, periksa lagi sebelum disimpan'); }
    } catch { kabari('Fotonya gagal dikirim. Pilih sendiri di bawah.', false); } finally { setMemindai(false); }
  };

  const nama = harga.filter((h) => tanda?.jenis.includes(h.id)).map((h) => h.nama).join(', ');
  const khusus = tanda ? [tanda.bantu && 'Dibantu angkat', tanda.titip && `Dititipkan ke No. ${tanda.titip}`].filter(Boolean).join(' | ') : '';
  const adaKhusus = !!(tanda?.bantu || tanda?.titip || tanda?.catatan);

  return (
    <>
      {tanda && tanda.kantong > 0 ? (
        <div className="rounded-sedang bg-white/10 p-4">
          <div className="flex items-center gap-4">
            <span className="angka grid size-14 shrink-0 place-items-center rounded-sedang bg-kuning pt-1.5 text-[30px] text-kopi">{tanda.kantong}</span>
            <div className="min-w-0 flex-1"><p className="text-[18px] leading-tight font-bold">kantong ditandai</p><p className="mt-0.5 truncate text-white/80">{nama || 'Isinya belum dipilih'}</p></div>
          </div>
          {khusus && <p className="mt-3 border-t border-white/15 pt-3 text-[15px] font-semibold text-pucuk">{khusus}</p>}
          {bisa ? (
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button type="button" onClick={isi} className={tombol('terang', 'sedang')}>Ubah</button>
              <button type="button" disabled={jalan} onClick={() => kirim(() => batalkanTanda(kunjungan))} className={tombol('terang', 'sedang')}>Batalkan</button>
            </div>
          ) : <p className="mt-3 text-[15px] text-white/85">Taruh di depan rumah sebelum {pengepul} datang.</p>}
        </div>
      ) : bisa ? (
        <div>
          {tanda && <p className="mb-3 text-white/85">Kamu menulis kosong. Kalau ternyata ada, tandai saja.</p>}
          <div className={`grid gap-2.5 ${tanda ? '' : 'sm:grid-cols-[1fr_auto]'}`}>
            <button type="button" onClick={isi} className={tombol('aksi')}>Ada barang</button>
            {!tanda && <button type="button" disabled={jalan} onClick={() => kirim(() => tandai({ kunjungan, kantong: 0, jenis: [] }))} className={tombol('terang')}>Minggu ini kosong</button>}
          </div>
          <p className="mt-3 text-[15px] text-white/75">Bisa ditandai sampai {batas}. Kalau terlewat, {pengepul} tetap datang.</p>
        </div>
      ) : <p className="rounded-sedang bg-white/10 p-4 text-white/90">Waktu menandai sudah lewat. {pengepul} tetap lewat, jadi barangnya masih bisa kamu serahkan di depan rumah.</p>}

      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Berapa kantong?">
        <form className="text-tinta" onSubmit={(e) => { e.preventDefault(); kirim(() => tandai({ kunjungan, kantong, jenis, bantu, titip: titip ? Number(titip) : null, catatan })); }}>
          <div className="flex items-center justify-between rounded-besar bg-latar p-3">
            <button type="button" aria-label="Kurangi satu kantong" disabled={kantong <= 1} onClick={() => setKantong((k) => k - 1)} className="grid size-14 place-items-center rounded-sedang bg-white text-hutan hover:bg-embun disabled:opacity-40"><Minus weight="bold" size={24} /></button>
            <output className="angka pt-1 text-[52px]" aria-live="polite" aria-label={`${kantong} kantong`}>{kantong}</output>
            <button type="button" aria-label="Tambah satu kantong" disabled={kantong >= MAKS} onClick={() => setKantong((k) => k + 1)} className="grid size-14 place-items-center rounded-sedang bg-white text-hutan hover:bg-embun disabled:opacity-40"><Plus weight="bold" size={24} /></button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <TombolSuara hasil={dariSuara} contoh="Dua kantong, kardus sama botol" />
            {foto && (
              <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-embun px-5 font-bold text-hutan hover:bg-[#d5e9dd] has-focus-visible:outline-3 has-focus-visible:outline-daun">
                <Camera weight="fill" size={20} />{memindai ? 'Membaca foto' : 'Tebak dari foto'}
                <input type="file" accept="image/*" capture="environment" disabled={memindai} onChange={(e) => { void dariFoto(e.target.files?.[0]); e.target.value = ''; }} className="sr-only" />
              </label>
            )}
          </div>

          {harga.length > 0 && (
            <fieldset className="mt-7">
              <legend className="font-rambu mb-3 text-[19px] font-extrabold">Isinya apa saja?</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {harga.map((h) => {
                  const ya = jenis.includes(h.id);
                  return (
                    <label key={h.id} className={`flex min-h-[56px] cursor-pointer items-center gap-2.5 rounded-sedang px-3.5 leading-tight font-bold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-daun ${ya ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'}`}>
                      <input type="checkbox" checked={ya} onChange={() => pilih(h.id)} className="sr-only" /><IkonBarang ikon={h.ikon} className="size-8 shrink-0" />{h.nama}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          <details open={adaKhusus || undefined} className="group mt-6 rounded-sedang bg-latar">
            <summary className="flex min-h-14 list-none items-center justify-between gap-3 px-4 font-bold [&::-webkit-details-marker]:hidden">Permintaan khusus<CaretDown weight="bold" size={18} className="transition-transform group-open:rotate-180" /></summary>
            <div className="grid gap-4 px-4 pb-4">
              <label className="flex min-h-12 cursor-pointer items-center gap-3 font-semibold"><input type="checkbox" checked={bantu} onChange={(e) => setBantu(e.target.checked)} className="size-6 shrink-0 accent-hutan" />Minta dibantu angkat dari dalam rumah</label>
              <label className="block"><span className="mb-1.5 block font-semibold">Titip ke rumah nomor</span>
                <input value={titip} onChange={(e) => { setTitip(e.target.value.replace(/\D/g, '').slice(0, 2)); setSalah(null); }} inputMode="numeric" placeholder={`1 sampai ${jumlahRumah}, kosongkan kalau tidak`} aria-invalid={salah ? true : undefined} className={`${ISIAN} bg-white`} />
                {(salah || (titip && Number(titip) === noRumah)) && <span className="mt-1.5 block font-semibold text-bata">{salah ?? 'Itu nomor rumahmu sendiri.'}</span>}
              </label>
              <label className="block"><span className="mb-1.5 block font-semibold">Catatan untuk {pengepul}</span><input value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={120} placeholder="Ada lemari bekas di teras" className={`${ISIAN} bg-white`} /></label>
            </div>
          </details>

          <button type="submit" disabled={jalan} className={tombol('utama', 'besar', 'mt-6 w-full')}>{jalan ? 'Menyimpan' : 'Tandai ada barang'}</button>
          <p className="mt-3 text-center text-[15px] text-abu">Cukup perkiraan. Beratnya ditimbang di depan rumah.</p>
        </form>
      </Lembar>
    </>
  );
}

/** Foto dikecilkan di HP dulu supaya hemat kuota. */
async function kecilkan(f: File): Promise<string> {
  const b = await createImageBitmap(f);
  const s = Math.min(1, 1024 / Math.max(b.width, b.height));
  const c = document.createElement('canvas');
  c.width = Math.round(b.width * s); c.height = Math.round(b.height * s);
  c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

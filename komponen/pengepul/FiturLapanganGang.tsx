'use client';
import { CaretDoubleRight, HandHeart, MapPin, NavigationArrow, SkipForward, SpeakerHigh, Warning } from '@phosphor-icons/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { tiba } from '@/lib/aksi/pengepul';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

export interface TargetRumah {
  id: string;
  no_rumah: number;
  nama: string;
  kantong: number;
  bantuAngkat: boolean;
}

const ALASAN_LEWATI = ['Pagar tutup', 'Barang tidak ada', 'Rumah kosong'];

export function PanelRuteSatuJempol({
  kunjunganId,
  gang,
  sudahTiba,
  antrean,
}: {
  kunjunganId: string;
  gang: string;
  sudahTiba: boolean;
  antrean: TargetRumah[];
}) {
  const [lewatiMap, setLewatiMap] = useState<Record<string, string>>({});
  const [modalLewati, setModalLewati] = useState(false);
  const [alasan, setAlasan] = useState(ALASAN_LEWATI[0]!);
  const [alasanLain, setAlasanLain] = useState('');
  const [jalanTiba, mulaiTiba] = useTransition();
  const router = useRouter();
  const kabari = useKabar();
  const kunci = `ecova_lewati_${kunjunganId}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(kunci);
      if (raw) setLewatiMap(JSON.parse(raw) as Record<string, string>);
    } catch {
      // ignore
    }
  }, [kunci]);

  const aktifList = antrean.filter((r) => !lewatiMap[r.id]);
  const berikut = aktifList[0] ?? null;
  const jumlahDilewati = Object.keys(lewatiMap).length;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${gang}, Tulangan, Sidoarjo`)}`;

  function bacakanRumah(r: TargetRumah) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      kabari(`Rumah No. ${r.no_rumah}, ${r.nama}, ${r.kantong} kantong.`, true);
      return;
    }
    window.speechSynthesis.cancel();
    const teks = `Rumah berikutnya, nomor ${r.no_rumah}, atas nama ${r.nama}, ${r.kantong} kantong.${
      r.bantuAngkat ? ' Perlu bantu angkat.' : ''
    }`;
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = 'id-ID';
    u.rate = 0.98;
    window.speechSynthesis.speak(u);
    kabari(`Membacakan: No. ${r.no_rumah} (${r.nama})`, true);
  }

  function simpanLewati() {
    if (!berikut) return;
    const ket = alasanLain.trim() || alasan;
    const baru = { ...lewatiMap, [berikut.id]: ket };
    setLewatiMap(baru);
    try {
      window.localStorage.setItem(kunci, JSON.stringify(baru));
    } catch {
      // ignore
    }
    setModalLewati(false);
    setAlasanLain('');
    kabari(`No. ${berikut.no_rumah} dilewati (${ket}).`, true);
  }

  function resetLewati() {
    setLewatiMap({});
    try {
      window.localStorage.removeItem(kunci);
    } catch {
      // ignore
    }
    kabari('Daftar rumah dilewati direset.', true);
  }

  return (
    <section className="flex flex-1 flex-col overflow-hidden rounded-[22px] border border-[#e5e9f0] bg-white shadow-[0_8px_28px_-12px_rgba(15,23,42,0.12)]">
      {/* Gojek Driver Top Map Area */}
      <div className="relative h-48 w-full overflow-hidden bg-[#eef3ee] sm:h-56">
        <img
          src="/gambar/peta-tulangan-gojek.jpg"
          alt={`Peta rute ${gang}`}
          className="h-full w-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/15" />

        {/* Top Floating Controls */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-tinta shadow-sm">
            <span className="size-2 rounded-full bg-[#168f4d]" />
            {gang} · Sidoarjo
          </span>

          <div className="flex items-center gap-1.5">
            {jumlahDilewati > 0 && (
              <button
                type="button"
                onClick={resetLewati}
                className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-tinta shadow-sm hover:bg-white"
              >
                Reset ({jumlahDilewati})
              </button>
            )}
            {berikut && (
              <button
                type="button"
                onClick={() => setModalLewati(true)}
                className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#b91c1c] shadow-sm hover:bg-white"
              >
                <Warning weight="fill" size={13} />
                <span>Lewati</span>
              </button>
            )}
          </div>
        </div>

        {/* Route Pins on Map */}
        {berikut && (
          <>
            <div className="absolute left-[22%] top-[56%] flex items-center gap-1 rounded-full bg-[#f97316] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-md ring-2 ring-white">
              <span>2</span>
              <span>Titik Berikut</span>
            </div>
            <div className="absolute right-[18%] top-[36%] flex items-center gap-1 rounded-full bg-[#168f4d] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-md ring-2 ring-white">
              <span>1</span>
              <span>No. {berikut.no_rumah}</span>
            </div>
          </>
        )}

        {/* Floating Maps Navigation Button */}
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Arahkan di Google Maps"
          className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-[#0284c7] text-white shadow-md transition hover:bg-[#0369a1]"
        >
          <NavigationArrow weight="fill" size={18} />
        </a>
      </div>

      {/* Gojek Driver Bottom Order Sheet */}
      <div className="relative -mt-3 flex flex-1 flex-col justify-between rounded-t-[20px] bg-white px-4 pt-3 pb-4 sm:px-5 sm:pb-5">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#e2e8f0]" />

        {berikut ? (
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <div className="grid gap-3">
              {/* Step Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-full bg-[#168f4d] text-[12px] font-extrabold text-white">
                    1
                  </span>
                  <span className="text-[13px] font-bold text-tinta">OTW ke Rumah No. {berikut.no_rumah}</span>
                </div>
                <span className="rounded-full border border-[#bbf7d0] bg-[#eef8f2] px-2.5 py-0.5 text-[11px] font-bold text-[#168f4d]">
                  {aktifList.length} rumah tersisa
                </span>
              </div>

              {/* Target House Title + Voice Readout Button */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-sans text-[18px] font-extrabold leading-snug text-tinta">
                    No. {berikut.no_rumah}, {berikut.nama}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-abu">
                    {gang}, Kec. Tulangan, Kab. Sidoarjo · {berikut.kantong} kantong siap
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => bacakanRumah(berikut)}
                  title="Bacakan rumah berikutnya"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-[#168f4d] text-white shadow-xs transition hover:bg-rimba"
                >
                  <SpeakerHigh weight="fill" size={18} />
                </button>
              </div>

              {/* Dedicated Bantu Angkat Strip */}
              {berikut.bantuAngkat && (
                <div className="flex items-center gap-2.5 rounded-[12px] border border-[#fde68a] bg-[#fefce8] px-3.5 py-2.5 text-[12px] font-semibold text-[#b45309]">
                  <HandHeart weight="fill" size={16} className="shrink-0" />
                  <span>Perlu Bantu Angkat · Ketuk pintu &amp; bantu bawa kantong warga</span>
                </div>
              )}

              {/* Clean 2-Button Action Row: Buka Map + Lewati */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#eef8f2] px-3 text-[12px] font-bold text-[#168f4d] transition hover:bg-[#dcfce7]"
                >
                  <MapPin weight="fill" size={15} />
                  <span>Buka Map</span>
                </a>
                <button
                  type="button"
                  onClick={() => setModalLewati(true)}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#e5e9f0] bg-[#fafcfd] px-3 text-[12px] font-bold text-tinta transition hover:border-[#fca5a5] hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                >
                  <SkipForward weight="bold" size={14} />
                  <span>Lewati Rumah</span>
                </button>
              </div>
            </div>

            {/* Signature Gojek Driver Pill CTA */}
            {sudahTiba ? (
              <Link
                href={`/pengepul/gang/${kunjunganId}/timbang/${berikut.id}`}
                className="group relative flex h-12 w-full items-center justify-center rounded-full bg-[#168f4d] p-1.5 text-[14px] font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(22,143,77,0.5)] transition hover:bg-rimba"
              >
                <span className="absolute left-1.5 grid size-9 place-items-center rounded-full bg-white text-[#168f4d] transition-transform group-hover:translate-x-0.5">
                  <CaretDoubleRight weight="bold" size={17} />
                </span>
                <span>Sampai &amp; Mulai Timbang</span>
              </Link>
            ) : (
              <button
                type="button"
                disabled={jalanTiba}
                onClick={() =>
                  mulaiTiba(async () => {
                    const h = await tiba(kunjunganId);
                    if (!h.ok) {
                      kabari(h.pesan, false);
                      return;
                    }
                    router.push(`/pengepul/gang/${kunjunganId}/timbang/${berikut.id}`);
                  })
                }
                className="group relative flex h-12 w-full items-center justify-center rounded-full bg-[#168f4d] p-1.5 text-[14px] font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(22,143,77,0.5)] transition hover:bg-rimba disabled:opacity-70"
              >
                <span className="absolute left-1.5 grid size-9 place-items-center rounded-full bg-white text-[#168f4d] transition-transform group-hover:translate-x-0.5">
                  <CaretDoubleRight weight="bold" size={17} />
                </span>
                <span>{jalanTiba ? 'Membuka Timbangan...' : 'Sampai & Mulai Timbang'}</span>
              </button>
            )}
          </div>
        ) : (
          <p className="py-2 text-center text-[13px] font-medium text-abu">
            Tidak ada antrean aktif tersisa di {gang}.
          </p>
        )}
      </div>

      <Lembar
        buka={modalLewati}
        tutup={() => setModalLewati(false)}
        judul={berikut ? `Lewati No. ${berikut.no_rumah} (${berikut.nama})?` : 'Lewati rumah'}
      >
        <p className="text-[14px] text-abu">Pilih alasan melewati rumah ini agar catatan rute tetap rapi.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {ALASAN_LEWATI.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setAlasan(item);
                setAlasanLain('');
              }}
              className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                alasan === item && !alasanLain
                  ? 'border-[#168f4d] bg-[#eef8f2] text-[#168f4d]'
                  : 'border-garis bg-[#fafcfd] text-abu hover:text-tinta'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={alasanLain}
          onChange={(e) => setAlasanLain(e.target.value)}
          placeholder="Atau tulis catatan lain..."
          className="mt-3 h-10 w-full rounded-[10px] border border-garis bg-[#fafcfd] px-3 text-[13px] text-tinta focus:border-[#168f4d] focus:bg-white focus:outline-none"
        />
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setModalLewati(false)}
            className="h-10 rounded-[10px] border border-garis bg-white text-[13px] font-semibold text-tinta"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={simpanLewati}
            className="h-10 rounded-[10px] bg-[#168f4d] text-[13px] font-semibold text-white hover:bg-rimba"
          >
            Konfirmasi Lewati
          </button>
        </div>
      </Lembar>
    </section>
  );
}

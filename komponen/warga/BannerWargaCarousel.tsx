'use client';
import { CaretLeft, CaretRight, MagnifyingGlass, QrCode, X } from '@phosphor-icons/react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { rupiah } from '@/lib/angka';

interface SlideItem {
  tag: string;
  judul: string;
  subjudul: string;
  angkaUtama: string;
  labelUtama: string;
  angkaKedua: string;
  labelKedua: string;
}

interface MaterialCari {
  id: string;
  nama: string;
  per_kg: number | null;
}

const MENU_CARI = [
  { judul: 'Titip Tetangga & Bantu Angkat', ket: 'Layanan Warga', ke: '/warga/layanan' },
  { judul: 'Sedekah Barang untuk Gang', ket: 'Layanan Warga', ke: '/warga/layanan' },
  { judul: 'Kardus Cari Pemilik (UMKM)', ket: 'Layanan Warga', ke: '/warga/layanan' },
  { judul: 'Hari Bongkar Gudang', ket: 'Jadwal Khusus RT', ke: '/warga/layanan' },
  { judul: 'Arsip Nota & Konfirmasi Setuju', ket: 'Riwayat Transaksi', ke: '/warga/nota' },
  { judul: 'Riwayat Kedatangan Petugas', ket: 'Log Mingguan', ke: '/warga/riwayat' },
  { judul: 'Mode Mudah (Tampilan Lansia)', ket: 'Pengaturan Akun', ke: '/warga/akun' },
];

export function BannerWargaCarousel({
  namaGang,
  noRumah,
  slides,
  harga,
}: {
  namaGang: string;
  noRumah: number;
  slides: SlideItem[];
  harga: MaterialCari[];
}) {
  const [aktif, setAktif] = useState(0);
  const [cari, setCari] = useState('');
  const [modalInfo, setModalInfo] = useState(false);
  const [fokus, setFokus] = useState(false);
  const s = slides[aktif] ?? slides[0]!;

  function geser(arah: number) {
    setAktif((i) => (i + arah + slides.length) % slides.length);
  }

  const hasilMaterial = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return harga.slice(0, 4);
    return harga.filter((h) => h.nama.toLowerCase().includes(q));
  }, [cari, harga]);

  const hasilMenu = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return MENU_CARI.slice(0, 3);
    return MENU_CARI.filter(
      (m) => m.judul.toLowerCase().includes(q) || m.ket.toLowerCase().includes(q),
    );
  }, [cari]);

  return (
    <div className="grid gap-4">
      {/* Real Interactive Search Bar with Instant Results Dropdown */}
      <div className="relative z-20">
        <div className="flex items-center gap-3 rounded-full border border-[#e2e8f0] bg-white px-4 py-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] focus-within:border-[#168f4d]">
          <MagnifyingGlass weight="bold" size={18} className="shrink-0 text-[#168f4d]" />
          <input
            type="search"
            value={cari}
            onFocus={() => setFokus(true)}
            onBlur={() => setTimeout(() => setFokus(false), 180)}
            onChange={(e) => {
              setCari(e.target.value);
              setFokus(true);
            }}
            placeholder={`Cari harga kardus, botol, sedekah, atau jadwal ${namaGang}...`}
            className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-tinta placeholder:text-abu focus:outline-none"
          />
          {cari && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => setCari('')}
              className="grid size-6 place-items-center rounded-full bg-[#f4f6fa] text-abu hover:text-tinta"
            >
              <X weight="bold" size={12} />
            </button>
          )}
          <span className="flex shrink-0 items-center gap-1.5 border-l border-garis pl-3 text-[12px] font-bold text-tinta">
            <QrCode size={17} className="text-[#168f4d]" />
            <span>No. {noRumah}</span>
          </span>
        </div>

        {fokus && (
          <div className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-[18px] border border-[#e2e8f0] bg-white p-3 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.16)]">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="px-2 pb-1.5 text-[11px] font-bold text-abu uppercase">Harga Material</p>
                {hasilMaterial.length > 0 ? (
                  <ul className="grid gap-1">
                    {hasilMaterial.map((h) => (
                      <li key={h.id}>
                        <a
                          href="#tarif-material"
                          onMouseDown={() => setFokus(false)}
                          className="flex items-center justify-between rounded-[10px] px-2.5 py-2 text-[13px] hover:bg-[#eef8f2]"
                        >
                          <span className="font-semibold text-tinta">{h.nama}</span>
                          <span className="font-bold text-[#168f4d]">
                            {h.per_kg != null ? `${rupiah(h.per_kg)}/kg` : '-'}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-2 py-2 text-[12px] text-abu">Material tidak ditemukan.</p>
                )}
              </div>

              <div>
                <p className="px-2 pb-1.5 text-[11px] font-bold text-abu uppercase">Fitur &amp; Layanan Warga</p>
                {hasilMenu.length > 0 ? (
                  <ul className="grid gap-1">
                    {hasilMenu.map((m) => (
                      <li key={m.judul}>
                        <Link
                          href={m.ke}
                          className="block rounded-[10px] px-2.5 py-2 hover:bg-[#f4f6fa]"
                        >
                          <p className="text-[13px] font-semibold text-tinta">{m.judul}</p>
                          <p className="text-[11px] text-abu">{m.ket}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-2 py-2 text-[12px] text-abu">Layanan tidak ditemukan.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rich Spotify-style Emerald Hero Banner — Clean Dot-Matrix Motif & Uncrowded */}
      <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#168f4d] via-[#127a44] to-[#0c4f38] px-6 py-5 text-white shadow-[0_14px_34px_-14px_rgba(22,143,77,0.42)] sm:px-7 sm:py-6">
        {/* Crisp architectural dot-matrix texture + soft spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            maskImage: 'linear-gradient(120deg, transparent 20%, rgba(0,0,0,0.85) 100%)',
            WebkitMaskImage: 'linear-gradient(120deg, transparent 20%, rgba(0,0,0,0.85) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#4ade80]/15 blur-3xl"
        />

        <div className="relative z-10 grid items-center gap-5 sm:grid-cols-[1.2fr_1fr]">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-white/16 px-3 py-0.5 text-[11px] font-semibold tracking-wide">
              {s.tag}
            </span>
            <h2 className="mt-2.5 line-clamp-1 font-sans text-[22px] font-bold leading-tight tracking-tight text-white sm:text-[25px]">
              {s.judul}
            </h2>
            <p className="mt-1 line-clamp-1 max-w-[44ch] text-[13px] text-white/85">{s.subjudul}</p>
            <div className="mt-3.5">
              <button
                type="button"
                onClick={() => setModalInfo(true)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[12px] font-bold text-[#0f5c42] shadow-xs transition hover:bg-[#f0fdf4]"
              >
                <span>Lihat Ringkasan</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-[16px] border border-white/15 bg-black/18 px-5 py-4 backdrop-blur-xs">
            <div>
              <p className="text-[11px] font-medium text-white/80">{s.labelUtama}</p>
              <p className="mt-1 text-[28px] font-extrabold leading-none text-[#facc15] sm:text-[32px]">
                {s.angkaUtama}
              </p>
            </div>
            <div className="h-9 w-px bg-white/15" />
            <div className="text-right">
              <p className="text-[11px] font-medium text-white/80">{s.labelKedua}</p>
              <p className="mt-1 text-[20px] font-bold leading-tight text-white">{s.angkaKedua}</p>
            </div>
          </div>
        </div>

        {/* Clean Controls */}
        <div className="relative z-10 mt-3.5 flex items-center justify-between border-t border-white/10 pt-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              {slides.map((item, idx) => (
                <button
                  key={item.tag}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setAktif(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === aktif ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/65'
                  }`}
                />
              ))}
            </div>
            <span className="hidden text-[11px] font-medium text-white/75 sm:inline">
              · {aktif + 1} / {slides.length} · {namaGang}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Slide sebelumnya"
              onClick={() => geser(-1)}
              className="grid size-8 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <CaretLeft weight="bold" size={14} />
            </button>
            <button
              type="button"
              aria-label="Slide berikutnya"
              onClick={() => geser(1)}
              className="grid size-8 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <CaretRight weight="bold" size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Spotify-style Modal Text Summary */}
      {modalInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ringkasan Jadwal dan Program Warga"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setModalInfo(false)}
        >
          <div
            className="w-full max-w-[440px] overflow-hidden rounded-[24px] bg-gradient-to-b from-[#168f4d] via-[#105b3a] to-[#0f172a] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#86efac]">
                {s.tag} · {namaGang}
              </span>
              <button
                type="button"
                aria-label="Tutup ringkasan"
                onClick={() => setModalInfo(false)}
                className="grid size-8 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <X weight="bold" size={15} />
              </button>
            </div>

            <h3 className="mt-4 font-sans text-[22px] font-bold leading-snug text-white">{s.judul}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-white/85">{s.subjudul}</p>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-[16px] border border-white/12 bg-black/25 p-4">
              <div>
                <p className="text-[11px] text-white/70">{s.labelUtama}</p>
                <p className="mt-0.5 text-[24px] font-extrabold text-[#facc15]">{s.angkaUtama}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-white/70">{s.labelKedua}</p>
                <p className="mt-0.5 text-[22px] font-bold text-white">{s.angkaKedua}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 rounded-[14px] bg-white/8 p-3.5 text-[12px] text-white/85">
              <p>• Pastikan kantong dipilah sebelum batas waktu pukul 20.00.</p>
              <p>• Gunakan tombol suara (maskot ECOVA) bila ingin menandai cepat.</p>
              <p>• Cek tab Layanan untuk Titip Tetangga atau Sedekah Gang.</p>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalInfo(false)}
                className="rounded-full bg-white px-5 py-2 text-[13px] font-bold text-[#0f5c42] transition hover:bg-[#f0fdf4]"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

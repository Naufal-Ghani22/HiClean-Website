'use client';
import { Camera, Minus, Plus, Sparkle } from '@phosphor-icons/react';
import { useState, useTransition } from 'react';
import { rupiah } from '@/lib/angka';
import { batalkanTanda, tandai } from '@/lib/aksi/warga';
import type { Hasil } from '@/lib/aksi/hasil';
import type { Harga } from '@/lib/data/umum';
import type { Tanda } from '@/lib/data/warga';
import { tombol } from '../dasar/gaya';
import { IkonBarang } from '../dasar/IkonBarang';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

const MAKS = 20;

export function TandaiBarang({
  kunjungan,
  tanda,
  harga,
  bisa,
  batas,
  pengepul,
  sebutHari,
}: {
  kunjungan: string;
  tanda: Tanda | null;
  harga: Harga[];
  bisa: boolean;
  batas: string;
  pengepul: string;
  sebutHari: string;
}) {
  const [buka, setBuka] = useState(false);
  const [kantong, setKantong] = useState(1);
  const [jenis, setJenis] = useState<string[]>([]);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [hasilDeteksi, setHasilDeteksi] = useState<{
    estimasiKg: number;
    estimasiRupiah: number;
    catatan: string;
  } | null>(null);
  const [memindai, setMemindai] = useState(false);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();

  const kirim = (aksi: () => Promise<Hasil>) =>
    mulai(async () => {
      const h = await aksi();
      if (h.ok) setBuka(false);
      if (h.pesan) kabari(h.pesan, h.ok);
    });

  const mulaiIsi = () => {
    setKantong(tanda?.kantong || 1);
    setJenis(tanda?.jenis ?? []);
    setFotoPreview(null);
    setHasilDeteksi(null);
    setBuka(true);
  };

  const pilih = (id: string) => setJenis((j) => (j.includes(id) ? j.filter((x) => x !== id) : [...j, id]));
  const namaJenis = harga.filter((h) => tanda?.jenis.includes(h.id)).map((h) => h.nama).join(', ');

  async function prosesFoto(file: File | undefined) {
    if (!file) return;
    setMemindai(true);
    try {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.readAsDataURL(file);
      });
      setFotoPreview(base64);

      const res = await fetch('/api/deteksi-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: file.type,
          fileName: file.name,
          daftarJenis: harga.map((h) => ({ id: h.id, nama: h.nama, per_kg: h.per_kg })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        detectedIds?: string[];
        estimasiKantong?: number;
        estimasiKg?: number;
        estimasiRupiah?: number;
        catatan?: string;
      };
      if (data.ok) {
        if (data.detectedIds?.length) setJenis(data.detectedIds);
        if (data.estimasiKantong) setKantong(data.estimasiKantong);
        setHasilDeteksi({
          estimasiKg: data.estimasiKg ?? 2,
          estimasiRupiah: data.estimasiRupiah ?? 3000,
          catatan: data.catatan ?? 'Material terdeteksi otomatis.',
        });
      }
    } finally {
      setMemindai(false);
    }
  }

  return (
    <>
      {tanda && tanda.kantong > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#bbf7d0] bg-[#eef8f2] px-5 py-4 text-tinta">
          <div>
            <p className="text-[16px] font-bold text-tinta">
              <span className="text-[#168f4d]">{tanda.kantong} kantong</span> sudah ditandai
            </p>
            <p className="mt-0.5 text-[12px] text-abu">
              {namaJenis || `Siap dijemput oleh ${pengepul}`}
            </p>
          </div>
          {bisa ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={mulaiIsi}
                className="inline-flex h-9 items-center justify-center rounded-full bg-[#168f4d] px-4 text-[12px] font-bold text-white transition-colors hover:bg-rimba"
              >
                Ubah
              </button>
              <button
                type="button"
                disabled={jalan}
                onClick={() => kirim(() => batalkanTanda(kunjungan))}
                className="inline-flex h-9 items-center justify-center rounded-full border border-garis bg-white px-4 text-[12px] font-semibold text-tinta transition-colors hover:bg-[#f4f6fa]"
              >
                Batalkan
              </button>
            </div>
          ) : (
            <span className="rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#168f4d]">
              Taruh di depan rumah
            </span>
          )}
        </div>
      ) : bisa ? (
        <div>
          {tanda && (
            <p className="mb-3 text-[14px] text-abu">
              Anda menulis kosong untuk minggu ini. Jika ternyata ada barang, silakan tandai kembali.
            </p>
          )}
          <div className="grid gap-2.5 sm:grid-cols-[1.4fr_1fr]">
            <button type="button" onClick={mulaiIsi} className={tombol('utama')}>
              Ada barang siap jemput
            </button>
            {!tanda && (
              <button
                type="button"
                disabled={jalan}
                onClick={() => kirim(() => tandai({ kunjungan, kantong: 0, jenis: [] }))}
                className={tombol('lembut')}
              >
                Minggu ini kosong
              </button>
            )}
          </div>
          {!tanda && <p className="mt-2.5 text-[12px] text-abu">Dapat ditandai hingga {batas}</p>}
        </div>
      ) : (
        <p className="rounded-[12px] border border-garis bg-[#fafcfd] p-4 text-[13px] text-abu">
          Batas menandai sudah lewat, namun barang Anda tetap dijemput saat {pengepul} melintas.
        </p>
      )}

      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Siapkan barang jemput">
        <div className="text-tinta">
          {/* AI Visual Sortir */}
          <div className="mb-6 rounded-[16px] border border-dashed border-hutan/40 bg-[#eef8f2]/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-hutan">
                  <Sparkle weight="fill" size={16} /> Deteksi Foto Otomatis
                </p>
                <p className="mt-0.5 text-[12px] text-abu">
                  Foto tumpukan barang untuk menebak kategori & estimasi nilai otomatis.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-hutan px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-rimba">
                <Camera weight="fill" size={16} />
                <span>{memindai ? 'Menganalisis...' : 'Foto / Unggah'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  disabled={memindai}
                  onChange={(e) => void prosesFoto(e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
            </div>

            {fotoPreview && (
              <div className="mt-3 flex items-center gap-3 rounded-[12px] bg-white p-2.5">
                <img src={fotoPreview} alt="Pratinjau barang" className="size-14 rounded-[8px] object-cover" />
                {hasilDeteksi ? (
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-tinta">{hasilDeteksi.catatan}</p>
                    <p className="mt-0.5 text-[12px] font-bold text-hutan">
                      Estimasi ~{hasilDeteksi.estimasiKg} kg · {rupiah(hasilDeteksi.estimasiRupiah)}
                    </p>
                  </div>
                ) : (
                  <p className="text-[12px] text-abu">Memproses gambar...</p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between rounded-besar bg-latar p-3">
            <button
              type="button"
              aria-label="Kurangi satu kantong"
              disabled={kantong <= 1}
              onClick={() => setKantong((k) => k - 1)}
              className="grid size-14 place-items-center rounded-sedang bg-white text-hutan hover:bg-embun disabled:opacity-40"
            >
              <Minus weight="bold" size={24} />
            </button>
            <output className="angka pt-1 text-[52px]" aria-live="polite" aria-label={`${kantong} kantong`}>
              {kantong}
            </output>
            <button
              type="button"
              aria-label="Tambah satu kantong"
              disabled={kantong >= MAKS}
              onClick={() => setKantong((k) => k + 1)}
              className="grid size-14 place-items-center rounded-sedang bg-white text-hutan hover:bg-embun disabled:opacity-40"
            >
              <Plus weight="bold" size={24} />
            </button>
          </div>

          {harga.length > 0 && (
            <fieldset className="mt-6">
              <legend className="font-rambu mb-3 text-[19px] font-extrabold">Isinya apa saja?</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {harga.map((h) => {
                  const ya = jenis.includes(h.id);
                  return (
                    <label
                      key={h.id}
                      className={`flex min-h-[56px] cursor-pointer items-center gap-2.5 rounded-sedang px-3.5 leading-tight font-bold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-daun ${
                        ya ? 'bg-hutan text-white' : 'bg-latar hover:bg-embun'
                      }`}
                    >
                      <input type="checkbox" checked={ya} onChange={() => pilih(h.id)} className="sr-only" />
                      <IkonBarang ikon={h.ikon} className="size-8 shrink-0" />
                      {h.nama}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
          <p className="mt-4 text-[13px] text-abu">Cukup perkiraan. Berat pastinya ditimbang di depan rumah.</p>
          <button
            type="button"
            disabled={jalan}
            onClick={() => kirim(() => tandai({ kunjungan, kantong, jenis }))}
            className={tombol('utama', 'besar', 'mt-4 w-full')}
          >
            {jalan ? 'Menyimpan...' : 'Tandai ada barang'}
          </button>
          <p className="sr-only">Untuk jemputan {sebutHari}</p>
        </div>
      </Lembar>
    </>
  );
}

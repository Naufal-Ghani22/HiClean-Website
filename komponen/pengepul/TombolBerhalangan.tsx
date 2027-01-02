'use client';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { useEffect, useState, useTransition } from 'react';
import { berhalangan } from '@/lib/aksi/pengepul';
import { tombol } from '../dasar/gaya';
import { useKabar } from '../dasar/Kabar';
import { Lembar } from '../dasar/Lembar';

const ALASAN_UMUM = ['Kendaraan bermasalah', 'Sakit / keperluan mendadak', 'Cuaca buruk / akses jalan'];

export function TombolBerhalangan({ id, ya, hari }: { id: string[]; ya: boolean; hari: string }) {
  const [buka, setBuka] = useState(false);
  const [datang, setDatang] = useState(false);
  const [alasan, setAlasan] = useState(ALASAN_UMUM[0]!);
  const [alasanKustom, setAlasanKustom] = useState('');
  const [alasanTersimpan, setAlasanTersimpan] = useState<string | null>(null);
  const [jalan, mulai] = useTransition();
  const kabari = useKabar();
  const kunci = `ecova_konfirmasi_pengepul_${hari}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(kunci);
      if (raw) {
        const parsed = JSON.parse(raw) as { status?: string; alasan?: string };
        if (parsed.status === 'datang') setDatang(true);
        if (parsed.alasan) setAlasanTersimpan(parsed.alasan);
      }
    } catch {
      // ignore
    }
  }, [kunci]);

  function konfirmasiDatang() {
    setDatang(true);
    try {
      window.localStorage.setItem(kunci, JSON.stringify({ status: 'datang' }));
    } catch {
      // ignore
    }
    kabari(`Konfirmasi hadir untuk ${hari} tersimpan.`, true);
  }

  const kirim = () =>
    mulai(async () => {
      const isiAlasan = alasanKustom.trim() || alasan;
      for (const k of id) {
        const h = await berhalangan(k, ya);
        if (!h.ok) return kabari(h.pesan, false);
      }
      try {
        window.localStorage.setItem(kunci, JSON.stringify({ status: ya ? 'berhalangan' : 'datang', alasan: ya ? isiAlasan : undefined }));
      } catch {
        // ignore
      }
      setAlasanTersimpan(ya ? isiAlasan : null);
      if (!ya) setDatang(true);
      setBuka(false);
      kabari(ya ? `Berhalangan dikirim (${isiAlasan}).` : 'Kamu kembali bertugas.', true);
    });

  if (!ya) {
    return (
      <div className="mt-3 grid gap-2.5">
        {alasanTersimpan && (
          <p className="rounded-[10px] border border-[#fde68a] bg-[#fefce8] px-3 py-2 text-[12px] font-medium text-[#a16207]">
            Alasan tercatat: {alasanTersimpan}
          </p>
        )}
        <button type="button" disabled={jalan} onClick={kirim} className={tombol('utama', 'sedang', 'w-full')}>
          Saya Jadi Bisa Datang
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={konfirmasiDatang}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] border px-3 text-[13px] font-bold transition-colors ${
            datang
              ? 'border-[#168f4d] bg-[#eef8f2] text-[#168f4d]'
              : 'border-[#168f4d] bg-[#168f4d] text-white hover:bg-rimba'
          }`}
        >
          <CheckCircle weight="fill" size={16} />
          <span>{datang ? 'Terkonfirmasi Datang' : 'Saya Datang'}</span>
        </button>

        <button
          type="button"
          onClick={() => setBuka(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-[#e5e9f0] bg-[#fafcfd] px-3 text-[13px] font-bold text-tinta transition-colors hover:border-[#fca5a5] hover:bg-[#fef2f2] hover:text-[#b91c1c]"
        >
          <WarningCircle weight="bold" size={16} />
          <span>Berhalangan</span>
        </button>
      </div>

      <Lembar buka={buka} tutup={() => setBuka(false)} judul="Konfirmasi Berhalangan & Alasan">
        <p className="text-[14px] text-abu">
          Rute {hari} akan ditandai perlu pengganti. Pilih alasan agar pengelola wilayah cepat menindaklanjuti.
        </p>

        <div className="mt-4 grid gap-2">
          <p className="text-[12px] font-semibold text-tinta">Pilih Alasan</p>
          <div className="flex flex-wrap gap-2">
            {ALASAN_UMUM.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setAlasan(item);
                  setAlasanKustom('');
                }}
                className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  alasan === item && !alasanKustom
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
            value={alasanKustom}
            onChange={(e) => setAlasanKustom(e.target.value)}
            placeholder="Atau tulis alasan lain..."
            className="mt-1 h-10 rounded-[10px] border border-garis bg-[#fafcfd] px-3 text-[13px] text-tinta focus:border-[#168f4d] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setBuka(false)}
            className="h-10 rounded-[10px] border border-garis bg-white px-4 text-[13px] font-semibold text-tinta transition hover:bg-[#f4f6fa]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={jalan}
            onClick={kirim}
            className="h-10 rounded-[10px] bg-[#168f4d] px-4 text-[13px] font-semibold text-white transition hover:bg-rimba disabled:opacity-60"
          >
            {jalan ? 'Mengirim...' : 'Kirim Alasan'}
          </button>
        </div>
      </Lembar>
    </>
  );
}

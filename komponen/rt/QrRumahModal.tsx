'use client';
import { Printer, QrCode } from '@phosphor-icons/react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Lembar } from '../dasar/Lembar';

export function QrRumahModal({
  namaGang,
  kodeGang,
  jumlahRumah,
}: {
  namaGang: string;
  kodeGang: string;
  jumlahRumah: number;
}) {
  const [buka, setBuka] = useState(false);
  const [items, setItems] = useState<{ no: number; dataUrl: string }[]>([]);

  useEffect(() => {
    if (!buka) return;
    let aktif = true;
    const total = Math.min(12, Math.max(1, jumlahRumah));
    const asal = typeof window !== 'undefined' ? window.location.origin : 'https://ecova.id';
    Promise.all(
      Array.from({ length: total }, async (_, i) => {
        const no = i + 1;
        const url = `${asal}/daftar?kode=${encodeURIComponent(kodeGang)}&rumah=${no}`;
        const dataUrl = await QRCode.toDataURL(url, { width: 140, margin: 1 });
        return { no, dataUrl };
      }),
    ).then((res) => {
      if (aktif) setItems(res);
    });
    return () => {
      aktif = false;
    };
  }, [buka, kodeGang, jumlahRumah]);

  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className="inline-flex items-center gap-1.5 rounded-[10px] border border-garis bg-white px-3 py-1.5 text-[12px] font-semibold text-tinta transition-colors hover:bg-[#f4f6fa]"
      >
        <QrCode weight="bold" size={16} className="text-hutan" />
        <span>Stiker QR Pagar</span>
      </button>

      <Lembar buka={buka} tutup={() => setBuka(false)} judul={`Stiker QR Pagar · ${namaGang}`}>
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-[#f4f6fa] p-3.5 text-[12px] text-abu">
            <span>Tempel di pagar/kotak sampah rumah (termasuk warga tanpa HP).</span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-hutan px-3 py-1.5 font-semibold text-white hover:bg-rimba"
            >
              <Printer weight="fill" size={15} />
              <span>Cetak Stiker</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((it) => (
              <div
                key={it.no}
                className="flex flex-col items-center rounded-[14px] border border-garis bg-white p-3 text-center"
              >
                <span className="text-[10px] font-bold tracking-wider text-hutan uppercase">ECOVA · {namaGang}</span>
                <img src={it.dataUrl} alt={`QR Rumah No. ${it.no}`} className="my-2 size-24" />
                <b className="text-[14px] text-tinta">Rumah No. {it.no}</b>
                <span className="text-[10px] text-abu">Kode {kodeGang}</span>
              </div>
            ))}
          </div>
        </div>
      </Lembar>
    </>
  );
}

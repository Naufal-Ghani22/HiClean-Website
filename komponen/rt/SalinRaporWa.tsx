'use client';
import { ShareNetwork } from '@phosphor-icons/react';
import { angka, rupiah } from '@/lib/angka';
import { useKabar } from '../dasar/Kabar';

export function SalinRaporWa({
  namaWilayah,
  totalKg,
  emisiKg,
  hematTpaRp,
  partisipasiPersen,
}: {
  namaWilayah: string;
  totalKg: number;
  emisiKg: number;
  hematTpaRp: number;
  partisipasiPersen: number;
}) {
  const kabari = useKabar();

  async function salin() {
    const teks = [
      `*LAPORAN DAMPAK LINGKUNGAN ECOVA*`,
      `Wilayah: *${namaWilayah}*`,
      `--------------------------------`,
      `• Material Terkelola: *${angka(Math.round(totalKg * 10) / 10)} kg*`,
      `• Emisi Karbon Dicegah: *${angka(emisiKg)} kg CO2e*`,
      `• Efisiensi Biaya TPA: *${rupiah(hematTpaRp)}*`,
      `• Partisipasi Warga: *${partisipasiPersen}%*`,
      `--------------------------------`,
      `Terima kasih kepada seluruh warga dan mitra pengumpul yang konsisten memilah dari rumah.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(teks);
      kabari('Rapor dampak siap tempel ke WhatsApp berhasil disalin.', true);
    } catch {
      kabari('Gagal menyalin otomatis. Silakan salin manual.', false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void salin()}
      className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-garis bg-white px-4 text-[13px] font-semibold text-tinta transition-colors hover:bg-[#f4f6fa]"
    >
      <ShareNetwork weight="bold" size={16} className="text-hutan" />
      <span>Salin Rapor WA</span>
    </button>
  );
}

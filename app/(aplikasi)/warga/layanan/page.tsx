import type { Metadata } from 'next';
import { KepalaHalaman } from '@/komponen/dasar/Halaman';
import { LayananKomunitasWarga } from '@/komponen/warga/LayananKomunitasWarga';
import { PreferensiSaldo } from '@/komponen/warga/PreferensiSaldo';
import { berandaWarga } from '@/lib/data/warga';
import { wajib } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Layanan Komunitas Warga' };

export default async function HalamanLayananWarga() {
  const p = await wajib('warga');
  const { jumlahRumah, nota } = await berandaWarga(p);
  const totalNilai = nota.reduce((a, n) => a + n.total, 0);

  return (
    <div className="grid gap-6">
      <KepalaHalaman
        judul="Layanan & Program Wilayah"
        keterangan="Pilih bantuan penjemputan, sedekah lingkungan, atau penyaluran kardus ke UMKM sekitar."
      />

      <PreferensiSaldo akumulasiRp={totalNilai} />

      <LayananKomunitasWarga
        namaGang={p.nama_gang ?? p.nama_wilayah}
        noRumah={p.no_rumah ?? 1}
        jumlahRumah={jumlahRumah}
      />
    </div>
  );
}

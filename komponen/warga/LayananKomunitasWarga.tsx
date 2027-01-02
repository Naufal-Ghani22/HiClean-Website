'use client';
import { CheckCircle, Clock, MapPin, Receipt } from '@phosphor-icons/react';
import { useState } from 'react';
import { rupiah } from '@/lib/angka';
import { useKabar } from '../dasar/Kabar';

const KEBUTUHAN_UMKM = [
  { id: 'umkm-1', umkm: 'UMKM Keripik Melati', butuh: 'Kardus ukuran sedang (15 lembar)', harga: 3000, lokasi: 'Tulangan, Sidoarjo' },
  { id: 'umkm-2', umkm: 'Toko Roti Maju', butuh: 'Kardus bersih utuh (10 lembar)', harga: 3500, lokasi: 'Kepadangan, Sidoarjo' },
] as const;

const BARANG_BONGKAR = ['Lemari / Rak Kayu', 'Elektronik Rusak', 'Tumpukan Kardus Lama', 'Besi & Logam Berat'] as const;

type TabLayanan = 'bantuan' | 'sedekah' | 'umkm' | 'bongkar';

const TABS: { id: TabLayanan; label: string }[] = [
  { id: 'bantuan', label: 'Titip & Bantu Angkat' },
  { id: 'sedekah', label: 'Sedekah Gang' },
  { id: 'umkm', label: 'Kardus UMKM' },
  { id: 'bongkar', label: 'Bongkar Gudang' },
];

export function LayananKomunitasWarga({
  namaGang,
  noRumah,
  jumlahRumah,
}: {
  namaGang: string;
  noRumah: number;
  jumlahRumah: number;
}) {
  const [tab, setTab] = useState<TabLayanan>('bantuan');
  const [sedekah, setSedekah] = useState<'pribadi' | 'gang'>('pribadi');
  const [terkumpulGang, setTerkumpulGang] = useState(345000);
  const [bantuAngkat, setBantuAngkat] = useState(false);
  const [titipNo, setTitipNo] = useState<string>('');
  const [umkmKlaim, setUmkmKlaim] = useState<string[]>([]);
  const [umkmDetail, setUmkmDetail] = useState<string | null>(null);
  const [ikutBongkar, setIkutBongkar] = useState(false);
  const [itemBongkar, setItemBongkar] = useState<string[]>(['Tumpukan Kardus Lama']);
  const kabari = useKabar();

  const tetanggaOpsi = Array.from({ length: Math.min(12, Math.max(2, jumlahRumah)) }, (_, i) => i + 1).filter(
    (n) => n !== noRumah,
  );

  function pilihSedekah(mode: 'pribadi' | 'gang') {
    setSedekah(mode);
    if (mode === 'gang') {
      setTerkumpulGang((t) => t + 15000);
      kabari('Hasil jemputan berikutnya diarahkan untuk Sedekah Lampu Jalan Gang.', true);
    } else {
      kabari('Hasil penimbangan kembali diterima langsung ke akun Anda.', true);
    }
  }

  function klaimUmkm(id: string, nama: string) {
    if (!umkmKlaim.includes(id)) {
      setUmkmKlaim((prev) => [...prev, id]);
      kabari(`Klaim "Aku Punya" dikirim ke ${nama}. Jadwal serah terima tersedia.`, true);
    }
    setUmkmDetail(id);
  }

  function toggleBarangBongkar(item: string) {
    setItemBongkar((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  }

  return (
    <section className="rounded-[20px] border border-[#e5e9f0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      {/* Clean Tab Bar */}
      <div className="flex gap-2 overflow-x-auto border-b border-garis pb-4">
        {TABS.map((t) => {
          const aktif = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
                aktif
                  ? 'bg-hutan text-white'
                  : 'border border-garis bg-[#fafcfd] text-abu hover:bg-[#f4f6fa] hover:text-tinta'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content — Rich Interactive Feedback on Every Action */}
      <div className="mt-6">
        {tab === 'bantuan' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[16px] border border-garis bg-[#fafcfd] p-5 sm:p-6">
              <h2 className="font-sans text-[17px] leading-[1.4] font-bold text-tinta">Titip Barang ke Tetangga</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-abu">
                Saat Anda bepergian, titipkan kantong di rumah tetangga yang bersedia. Nota pembayaran tetap tercatat atas nama Anda (Rumah No. {noRumah}).
              </p>
              <label htmlFor="titip-rumah" className="mt-4 block text-[12px] font-semibold text-tinta">
                Pilih Rumah Tetangga
              </label>
              <select
                id="titip-rumah"
                value={titipNo}
                onChange={(e) => {
                  setTitipNo(e.target.value);
                  if (e.target.value) {
                    kabari(`Titip barang dicatat di Rumah No. ${e.target.value}.`, true);
                  }
                }}
                className="mt-1.5 h-10 w-full rounded-[10px] border border-garis bg-white px-3 text-[13px] font-medium text-tinta"
              >
                <option value="">Tidak menitip (jemput di Rumah No. {noRumah})</option>
                {tetanggaOpsi.map((n) => (
                  <option key={n} value={String(n)}>
                    Rumah No. {n} (Siap dititipi)
                  </option>
                ))}
              </select>

              {titipNo && (
                <div className="mt-4 rounded-[12px] border border-[#bbf7d0] bg-[#eef8f2] p-3.5 text-[12px]">
                  <p className="flex items-center gap-1.5 font-bold text-[#168f4d]">
                    <CheckCircle weight="fill" size={16} /> Tiket Penitipan Aktif
                  </p>
                  <p className="mt-1 text-tinta">
                    Lokasi jemput dialihkan ke <b>Rumah No. {titipNo}</b>. Nota &amp; uang tetap masuk ke pemilik <b>Rumah No. {noRumah}</b>.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between rounded-[16px] border border-garis bg-[#fafcfd] p-5 sm:p-6">
              <div>
                <h2 className="font-sans text-[17px] leading-[1.4] font-bold text-tinta">
                  Bantu Angkat <span className="font-semibold text-abu">(Lansia &amp; Disabilitas)</span>
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-abu">
                  Aktifkan opsi ini bila Anda membutuhkan bantuan mengangkat barang dari teras. Mitra pengumpul akan mengetuk pintu rumah Anda saat tiba.
                </p>

                {bantuAngkat && (
                  <div className="mt-4 rounded-[12px] border border-[#bbf7d0] bg-[#eef8f2] p-3.5 text-[12px]">
                    <p className="flex items-center gap-1.5 font-bold text-[#168f4d]">
                      <CheckCircle weight="fill" size={16} /> Tanda Bantu Angkat Aktif
                    </p>
                    <p className="mt-1 text-tinta">
                      Petugas melihat lencana <b>&ldquo;Ketuk Pintu &amp; Bantu Angkat&rdquo;</b> di daftar rute Rumah No. {noRumah}.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-garis pt-4">
                <span className="text-[13px] font-semibold text-tinta">
                  Status: {bantuAngkat ? 'Aktif (Ketuk Pintu)' : 'Tidak Aktif'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const baru = !bantuAngkat;
                    setBantuAngkat(baru);
                    kabari(
                      baru
                        ? 'Bantu Angkat aktif. Petugas akan mengetuk pintu saat tiba.'
                        : 'Status Bantu Angkat dimatikan.',
                      true,
                    );
                  }}
                  className={`rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                    bantuAngkat ? 'bg-hutan text-white' : 'border border-garis bg-white text-tinta hover:bg-[#f4f6fa]'
                  }`}
                >
                  {bantuAngkat ? 'Matikan' : 'Aktifkan'}
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'sedekah' && (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-sans text-[17px] font-bold text-tinta">Sedekah Barang untuk {namaGang}</h2>
                  <p className="mt-1 text-[13px] text-abu">
                    Pilih apakah hasil penimbangan masuk ke akun Anda atau disumbangkan untuk <b>Lampu Jalan &amp; Kas Gang</b>.
                  </p>
                </div>
                <span className="text-[18px] font-bold text-hutan">{rupiah(terkumpulGang)} terkumpul</span>
              </div>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#eef2f6]">
                <div
                  className="h-full rounded-full bg-hutan transition-all"
                  style={{ width: `${Math.min(100, Math.round((terkumpulGang / 500000) * 100))}%` }}
                />
              </div>
              <p className="mt-1.5 text-[12px] text-abu">Target dana bersama warga: Rp500.000 (transparan dilihat seluruh warga)</p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => pilihSedekah('pribadi')}
                  className={`rounded-[12px] border py-3 text-[13px] font-semibold transition-colors ${
                    sedekah === 'pribadi' ? 'border-hutan bg-[#eef8f2] text-hutan' : 'border-garis bg-white text-abu'
                  }`}
                >
                  Terima Sendiri
                </button>
                <button
                  type="button"
                  onClick={() => pilihSedekah('gang')}
                  className={`rounded-[12px] border py-3 text-[13px] font-semibold transition-colors ${
                    sedekah === 'gang' ? 'border-hutan bg-[#eef8f2] text-hutan' : 'border-garis bg-white text-abu'
                  }`}
                >
                  Sedekah untuk Gang
                </button>
              </div>
            </div>

            <div className="rounded-[16px] border border-garis bg-[#fafcfd] p-4">
              <p className="text-[12px] font-bold text-tinta uppercase">Rincian Alokasi &amp; Kontributor</p>
              <ul className="mt-3 grid gap-2 text-[12px]">
                <li className="flex justify-between">
                  <span className="text-abu">Lampu Jalan Gang (3 titik)</span>
                  <span className="font-semibold text-tinta">Rp225.000</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-abu">Perbaikan Pos Ronda</span>
                  <span className="font-semibold text-tinta">Rp120.000</span>
                </li>
                {sedekah === 'gang' && (
                  <li className="flex justify-between text-[#168f4d] font-semibold">
                    <span>Komitmen Rumah No. {noRumah}</span>
                    <span>Aktif Minggu Ini</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        )}

        {tab === 'umkm' && (
          <div>
            <h2 className="font-sans text-[17px] font-bold text-tinta">Kardus Cari Pemilik (Kebutuhan UMKM Lokal)</h2>
            <p className="mt-1 text-[13px] text-abu">
              Kardus bersih yang masih utuh dibeli langsung oleh UMKM sekitar untuk dipakai ulang dengan harga di atas kiloan.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {KEBUTUHAN_UMKM.map((u) => {
                const sudah = umkmKlaim.includes(u.id);
                const bukaDetail = umkmDetail === u.id;
                return (
                  <div
                    key={u.id}
                    className="rounded-[16px] border border-garis bg-[#fafcfd] p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[15px] font-bold text-tinta">{u.umkm}</p>
                        <p className="mt-0.5 text-[13px] text-abu">{u.butuh}</p>
                        <p className="mt-1 text-[14px] font-bold text-hutan">{rupiah(u.harga)} / lembar</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => klaimUmkm(u.id, u.umkm)}
                        className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-bold transition-colors ${
                          sudah ? 'bg-[#eef8f2] text-hutan border border-[#bbf7d0]' : 'bg-hutan text-white hover:bg-rimba'
                        }`}
                      >
                        {sudah ? 'Lihat Jadwal' : 'Aku Punya'}
                      </button>
                    </div>

                    {bukaDetail && (
                      <div className="mt-3.5 rounded-[12px] border border-[#bbf7d0] bg-white p-3 text-[12px]">
                        <p className="flex items-center gap-1.5 font-bold text-[#168f4d]">
                          <Receipt weight="fill" size={15} /> Kode Serah Terima: UMKM-{noRumah}09
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-abu">
                          <MapPin size={13} /> {u.lokasi} · Diambil bersamaan dengan jadwal jemput minggu ini.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'bongkar' && (
          <div className="grid gap-5 rounded-[16px] border border-garis bg-[#fafcfd] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-[54ch]">
                <span className="inline-block rounded-full bg-[#eef8f2] px-3 py-0.5 text-[11px] font-bold text-hutan uppercase">
                  Jadwal Khusus RT
                </span>
                <h2 className="mt-2 font-sans text-[18px] font-bold text-tinta">Hari Bongkar Gudang · Minggu, 17 Januari (08.00)</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-abu">
                  Kesempatan khusus untuk mengeluarkan barang berukuran besar atau tumpukan gudang lama yang tidak muat di jemputan rutin mingguan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !ikutBongkar;
                  setIkutBongkar(next);
                  kabari(next ? 'Rumah Anda masuk daftar Hari Bongkar Gudang.' : 'Pendaftaran Bongkar Gudang dibatalkan.', true);
                }}
                className={`shrink-0 rounded-full px-5 py-2.5 text-[13px] font-bold transition-colors ${
                  ikutBongkar ? 'bg-hutan text-white' : 'border border-hutan bg-white text-hutan hover:bg-[#eef8f2]'
                }`}
              >
                {ikutBongkar ? 'Terdaftar Ikut' : 'Ikut Keluarkan Barang'}
              </button>
            </div>

            {ikutBongkar && (
              <div className="rounded-[14px] border border-[#bbf7d0] bg-white p-4">
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-[#168f4d]">
                  <Clock weight="fill" size={16} /> Pilih Jenis Barang Besar yang Akan Dikeluarkan:
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {BARANG_BONGKAR.map((b) => {
                    const pilih = itemBongkar.includes(b);
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => toggleBarangBongkar(b)}
                        className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                          pilih ? 'bg-[#168f4d] text-white' : 'border border-garis bg-[#fafcfd] text-abu'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-[12px] text-abu">
                  Rumah No. {noRumah} terjadwal pada kloter pertama (08.00–09.30 WIB).
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

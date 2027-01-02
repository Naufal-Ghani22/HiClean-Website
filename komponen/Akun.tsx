'use client';
import { Bell, LockKey, Moon, SignOut, Sun } from '@phosphor-icons/react';
import { useActionState, useEffect, useState } from 'react';
import { gantiSandi, ubahNama } from '@/lib/aksi/akun';
import { keluar } from '@/lib/aksi/masuk';
import { Isian, PesanGagal, TombolKirim } from './dasar/Isian';
import { useKabar } from './dasar/Kabar';

type UkuranHuruf = 'kecil' | 'sedang' | 'besar';
type Tema = 'terang' | 'gelap';
type UrutanBeranda = 'jadwal' | 'katalog';

export function PengaturanAkun({ nama, contoh }: { nama: string; contoh: boolean }) {
  const [hasilNama, kirimNama] = useActionState(ubahNama, null);
  const [hasilSandi, kirimSandi] = useActionState(gantiSandi, null);
  const [namaBiodata, setNamaBiodata] = useState(nama);
  const [whatsapp, setWhatsapp] = useState('0812-3456-7890');
  const [patokan, setPatokan] = useState('Pagar hijau dekat pos ronda');
  const [ukuran, setUkuran] = useState<UkuranHuruf>('sedang');
  const [tema, setTema] = useState<Tema>('terang');
  const [urutan, setUrutan] = useState<UrutanBeranda>('jadwal');
  const [pengingat, setPengingat] = useState(true);
  const kabari = useKabar();

  useEffect(() => {
    try {
      const savedNama = window.localStorage.getItem('ecova_profil_nama');
      const savedWa = window.localStorage.getItem('ecova_profil_wa');
      const savedPatokan = window.localStorage.getItem('ecova_profil_patokan');
      const savedUkuran = window.localStorage.getItem('ecova_ukuran_huruf') as UkuranHuruf | null;
      const savedTema = window.localStorage.getItem('ecova_tema') as Tema | null;
      const savedUrutan = window.localStorage.getItem('ecova_urutan_beranda') as UrutanBeranda | null;
      const savedPengingat = window.localStorage.getItem('ecova_pengingat_h1');

      if (savedNama) setNamaBiodata(savedNama);
      if (savedWa) setWhatsapp(savedWa);
      if (savedPatokan) setPatokan(savedPatokan);
      if (savedUkuran === 'kecil' || savedUkuran === 'sedang' || savedUkuran === 'besar') {
        setUkuran(savedUkuran);
        terapkanUkuran(savedUkuran);
      }
      if (savedTema === 'terang' || savedTema === 'gelap') {
        setTema(savedTema);
        terapkanTema(savedTema);
      }
      if (savedUrutan === 'jadwal' || savedUrutan === 'katalog') setUrutan(savedUrutan);
      if (savedPengingat === '0') setPengingat(false);
    } catch {
      // ignore storage errors
    }
  }, []);

  function terapkanUkuran(u: UkuranHuruf) {
    document.body.classList.remove('ukuran-kecil', 'ukuran-sedang', 'ukuran-besar');
    document.body.classList.add(`ukuran-${u}`);
  }

  function terapkanTema(t: Tema) {
    document.body.classList.toggle('tema-gelap', t === 'gelap');
  }

  function pilihUkuran(u: UkuranHuruf) {
    setUkuran(u);
    terapkanUkuran(u);
    try {
      window.localStorage.setItem('ecova_ukuran_huruf', u);
    } catch {
      // ignore
    }
    kabari(`Ukuran huruf diatur ke ${u}.`, true);
  }

  function pilihTema(t: Tema) {
    setTema(t);
    terapkanTema(t);
    try {
      window.localStorage.setItem('ecova_tema', t);
    } catch {
      // ignore
    }
    kabari(`Tema tampilan diubah ke mode ${t}.`, true);
  }

  function pilihUrutan(u: UrutanBeranda) {
    setUrutan(u);
    try {
      window.localStorage.setItem('ecova_urutan_beranda', u);
    } catch {
      // ignore
    }
    kabari(
      u === 'jadwal'
        ? 'Urutan beranda memprioritaskan Jadwal Penjemputan.'
        : 'Urutan beranda memprioritaskan Katalog Harga Material.',
      true,
    );
  }

  function togglePengingat() {
    const baru = !pengingat;
    setPengingat(baru);
    try {
      window.localStorage.setItem('ecova_pengingat_h1', baru ? '1' : '0');
    } catch {
      // ignore
    }
    kabari(baru ? 'Pengingat jadwal H-1 diaktifkan.' : 'Pengingat jadwal H-1 dimatikan.', true);
  }

  function simpanBiodata(e: React.FormEvent) {
    e.preventDefault();
    try {
      window.localStorage.setItem('ecova_profil_nama', namaBiodata);
      window.localStorage.setItem('ecova_profil_wa', whatsapp);
      window.localStorage.setItem('ecova_profil_patokan', patokan);
    } catch {
      // ignore
    }
    kabari('Biodata dan informasi kontak berhasil disimpan.', true);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
      {/* Kolom Kiri: Biodata & Kontak */}
      <div className="flex flex-col">
        {contoh ? (
          <form
            onSubmit={simpanBiodata}
            className="flex h-full flex-col justify-between gap-4 rounded-[18px] border border-[#e5e9f0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
          >
            <div className="grid gap-4">
              <div>
                <h2 className="font-sans text-[16px] font-bold text-tinta">Biodata &amp; Kontak</h2>
                <p className="mt-0.5 text-[12px] text-abu">Perbarui nama tampilan, nomor WhatsApp, dan patokan rumah Anda.</p>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="bio-nama" className="text-[12px] font-semibold text-tinta">
                  Nama Lengkap
                </label>
                <input
                  id="bio-nama"
                  value={namaBiodata}
                  onChange={(e) => setNamaBiodata(e.target.value)}
                  required
                  className="h-10 rounded-[10px] border border-garis bg-[#fafcfd] px-3 text-[13px] text-tinta focus:border-[#168f4d] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="bio-wa" className="text-[12px] font-semibold text-tinta">
                  Nomor WhatsApp (Pengingat Jemput)
                </label>
                <input
                  id="bio-wa"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="h-10 rounded-[10px] border border-garis bg-[#fafcfd] px-3 text-[13px] text-tinta focus:border-[#168f4d] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="bio-patokan" className="text-[12px] font-semibold text-tinta">
                  Patokan / Catatan Lokasi Rumah
                </label>
                <input
                  id="bio-patokan"
                  value={patokan}
                  onChange={(e) => setPatokan(e.target.value)}
                  className="h-10 rounded-[10px] border border-garis bg-[#fafcfd] px-3 text-[13px] text-tinta focus:border-[#168f4d] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 pt-2">
              <div className="rounded-[12px] border border-[#e5e9f0] bg-[#fafcfd] px-4 py-3 text-[12px] text-abu">
                <p className="font-semibold text-tinta">Status Keanggotaan Wilayah</p>
                <p className="mt-0.5">Terdaftar aktif di layanan penjemputan rutin RT 04 · Sidoarjo.</p>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-garis pt-3">
                <span className="text-[12px] text-abu">Perubahan tersimpan di perangkat ini</span>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center justify-center rounded-[10px] bg-[#168f4d] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-rimba"
                >
                  Simpan Biodata
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form
            action={kirimNama}
            className="flex h-full flex-col justify-between gap-4 rounded-[18px] border border-[#e5e9f0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
          >
            <div className="grid gap-4">
              <Isian label="Nama panggilan" name="nama" defaultValue={nama} hasil={hasilNama} autoComplete="name" required />
              {hasilNama?.ok && <p role="status" className="text-[13px] font-semibold text-hutan">{hasilNama.pesan}</p>}
            </div>
            <div className="border-t border-garis pt-3">
              <TombolKirim className="h-9 px-4 text-[13px]">Simpan nama</TombolKirim>
            </div>
          </form>
        )}
      </div>

      {/* Kolom Kanan: Pengaturan Tampilan & Kenyamanan */}
      <div className="flex flex-col">
        <section className="grid h-full gap-5 rounded-[18px] border border-[#e5e9f0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div>
            <h2 className="font-sans text-[16px] font-bold text-tinta">Pengaturan Tampilan &amp; Tata Letak</h2>
            <p className="mt-0.5 text-[12px] text-abu">
              Atur ukuran huruf, tema warna, dan urutan tampilan di Beranda.
            </p>
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold text-tinta">Ukuran Huruf</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'kecil' as const, label: 'Kecil' },
                { id: 'sedang' as const, label: 'Sedang' },
                { id: 'besar' as const, label: 'Besar' },
              ].map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => pilihUkuran(u.id)}
                  className={`h-10 rounded-[10px] border px-3 text-[12px] font-semibold transition-colors ${
                    ukuran === u.id
                      ? 'border-[#168f4d] bg-[#eef8f2] text-[#168f4d]'
                      : 'border-garis bg-[#fafcfd] text-abu hover:text-tinta'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold text-tinta">Tema Tampilan</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => pilihTema('terang')}
                className={`flex h-10 items-center justify-center gap-1.5 rounded-[10px] border px-3 text-[12px] font-semibold transition-colors ${
                  tema === 'terang'
                    ? 'border-[#168f4d] bg-[#eef8f2] text-[#168f4d]'
                    : 'border-garis bg-[#fafcfd] text-abu hover:text-tinta'
                }`}
              >
                <Sun weight="bold" size={15} />
                <span>Terang</span>
              </button>
              <button
                type="button"
                onClick={() => pilihTema('gelap')}
                className={`flex h-10 items-center justify-center gap-1.5 rounded-[10px] border px-3 text-[12px] font-semibold transition-colors ${
                  tema === 'gelap'
                    ? 'border-[#168f4d] bg-[#eef8f2] text-[#168f4d]'
                    : 'border-garis bg-[#fafcfd] text-abu hover:text-tinta'
                }`}
              >
                <Moon weight="bold" size={15} />
                <span>Gelap</span>
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold text-tinta">Urutan Tampilan Beranda</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => pilihUrutan('jadwal')}
                className={`h-9 rounded-[10px] border text-[12px] font-semibold transition-colors ${
                  urutan === 'jadwal'
                    ? 'border-[#168f4d] bg-[#eef8f2] text-[#168f4d]'
                    : 'border-garis bg-[#fafcfd] text-abu hover:text-tinta'
                }`}
              >
                Jadwal Jemput Dulu
              </button>
              <button
                type="button"
                onClick={() => pilihUrutan('katalog')}
                className={`h-9 rounded-[10px] border text-[12px] font-semibold transition-colors ${
                  urutan === 'katalog'
                    ? 'border-[#168f4d] bg-[#eef8f2] text-[#168f4d]'
                    : 'border-garis bg-[#fafcfd] text-abu hover:text-tinta'
                }`}
              >
                Katalog Harga Dulu
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-garis pt-4">
            <div className="flex items-start gap-2.5">
              <Bell weight="duotone" size={18} className="mt-0.5 shrink-0 text-[#168f4d]" />
              <div>
                <p className="text-[13px] font-semibold text-tinta">Pengingat Jadwal H-1</p>
                <p className="text-[11px] text-abu">Kirim notifikasi satu hari sebelum petugas datang.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={togglePengingat}
              className={`h-8 shrink-0 rounded-full px-3.5 text-[11px] font-bold transition-colors ${
                pengingat ? 'bg-[#168f4d] text-white' : 'border border-garis bg-[#fafcfd] text-abu'
              }`}
            >
              {pengingat ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>
        </section>
      </div>

      {/* Paling Bawah Sendiri: Keamanan & Akses Akun */}
      <section className="grid gap-4 rounded-[18px] border border-[#e5e9f0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:col-span-2">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#eef8f2] text-[#168f4d]">
            <LockKey weight="duotone" size={20} />
          </span>
          <div>
            <h2 className="font-sans text-[16px] font-bold text-tinta">Keamanan &amp; Akses Akun</h2>
            <p className="mt-0.5 text-[12px] leading-relaxed text-abu">
              {contoh
                ? 'Anda sedang memakai akun demo resmi. Seluruh nota dan data Anda tetap terlindungi oleh sistem pembatasan akses per rumah.'
                : 'Jaga kerahasiaan kata sandi Anda dan perbarui secara berkala untuk melindungi catatan transaksi rumah tangga.'}
            </p>
          </div>
        </div>

        {!contoh && (
          <form action={kirimSandi} className="grid gap-3 border-t border-garis pt-4 sm:grid-cols-2">
            <Isian label="Kata sandi sekarang" name="lama" type="password" autoComplete="current-password" hasil={hasilSandi} required />
            <Isian label="Kata sandi baru" name="baru" type="password" autoComplete="new-password" bantu="Minimal 8 karakter" hasil={hasilSandi} required />
            <PesanGagal hasil={hasilSandi} kolom={['lama', 'baru']} />
            <div className="sm:col-span-2">
              <TombolKirim className="h-9 px-4 text-[13px]">Ganti kata sandi</TombolKirim>
            </div>
            {hasilSandi?.ok && <p role="status" className="text-[13px] font-semibold text-hutan sm:col-span-2">{hasilSandi.pesan}</p>}
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-4">
          <p className="text-[12px] text-abu">Perangkat ini sedang terhubung ke akun Anda.</p>
          <form action={keluar}>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-4 text-[12px] font-bold text-[#b91c1c] transition-colors hover:bg-[#fee2e2]"
            >
              <SignOut weight="bold" size={14} />
              <span>Keluar dari Perangkat</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

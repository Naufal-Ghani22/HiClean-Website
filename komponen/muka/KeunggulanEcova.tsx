const KEUNGGULAN = [
  {
    no: '01',
    judul: 'Rute cerdas & verifikasi lokasi',
    isi: 'Petugas langsung melihat wilayah dengan rumah siap jemput terbanyak, sementara jam tiba dan koordinat lokasi dicatat otomatis oleh sistem.',
  },
  {
    no: '02',
    judul: 'Transparansi tiga arah & saldo',
    isi: 'Warga, mitra pengumpul, dan pengelola melihat catatan berat, harga per kilogram, serta akumulasi transaksi dan poin lingkungan yang sama persis.',
  },
  {
    no: '03',
    judul: 'Inklusif tanpa wajib HP',
    isi: 'Warga lansia atau yang tidak memakai smartphone tetap bisa ikut. Petugas mencatat nomor rumah saat menimbang dan datanya tersimpan rapi.',
  },
  {
    no: '04',
    judul: 'Dampak emisi & hemat beban TPA',
    isi: 'Setiap kilogram material yang terkelola otomatis dihitung menjadi estimasi pengurangan emisi karbon dan penghematan biaya angkut TPA.',
  },
];

/** Bagian keunggulan inovasi ECOVA dengan tata letak editorial hairline tanpa kartu ikon generik. */
export function KeunggulanEcova() {
  return (
    <section id="keunggulan" aria-labelledby="judul-keunggulan" className="relative scroll-mt-20 overflow-hidden bg-white px-5 py-24 sm:px-8 lg:py-28">
      <img src="/gambar/pusat-kendali.jpg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.06] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
      <div className="relative mx-auto max-w-[1200px]">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 id="judul-keunggulan" className="text-[clamp(32px,4.4vw,52px)]">
            Kelola daur ulang <span className="text-abu/45">yang terukur dampaknya.</span>
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-abu">
            Bukan sekadar catatan manual. ECOVA menggabungkan prioritas rute cerdas, verifikasi kehadiran, dan perhitungan dampak lingkungan dalam satu alur kerja.
          </p>
        </div>

        <div className="mt-14 grid gap-x-12 gap-y-10 border-t border-garis pt-10 md:grid-cols-2">
          {KEUNGGULAN.map((k) => (
            <article key={k.no} className="grid grid-cols-[auto_1fr] gap-5">
              <span className="angka pt-1 text-[15px] text-hutan">{k.no}</span>
              <div>
                <h3 className="text-[22px] text-tinta">{k.judul}</h3>
                <p className="mt-2 max-w-[48ch] text-[15px] leading-relaxed text-abu">{k.isi}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

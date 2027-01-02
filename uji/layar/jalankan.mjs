// Menjalankan aplikasi hasil build di port sendiri dengan basis data kosong, lalu memakainya lewat peramban sungguhan.
//   npm run build && npm run uji:layar            semua kelompok
//   npm run uji:layar -- utama laporan            kelompok tertentu
//   ALAMAT=https://... npm run uji:layar          menguji alamat yang sudah tayang
import axe from 'axe-core';
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { chromium } from 'playwright-core';

// Kelompok bisa dijalankan bersamaan di port berbeda: PORT_UJI=3301 npm run uji:layar -- utama
const PORT = Number(process.env.PORT_UJI ?? 3299);
const DATA = `.data/uji-${PORT}`;
const alamat = process.env.ALAMAT ?? `http://localhost:${PORT}`;
const HASIL = `uji/layar/hasil/${PORT}`;
const mulai = Date.now();
await rm(HASIL, { recursive: true, force: true });
await mkdir(HASIL, { recursive: true });

let server;
if (!process.env.ALAMAT) {
  await rm(DATA, { recursive: true, force: true });
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], {
    env: { ...process.env, HICLEAN_DATA: DATA, HICLEAN_HTTP: '1', NEXT_TELEMETRY_DISABLED: '1' }, stdio: ['ignore', 'ignore', 'inherit'],
  });
  for (let i = 0; i < 60; i++) { if (await fetch(alamat).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 500)); }
  // Basis data kosong dibuat saat pertama kali dibutuhkan. Ditunggu di sini supaya tidak terhitung sebagai langkah pengguna.
  await fetch(`${alamat}/daftar?kode=SIAPKAN`);
}

// Mesin tanpa kartu grafis, misalnya server CI, memakai GPU tiruan: GPU_TIRUAN=1
const buka = { args: process.env.GPU_TIRUAN ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : [] };
const peramban = process.env.PERAMBAN ? await chromium.launch({ ...buka, executablePath: process.env.PERAMBAN })
  : await chromium.launch({ ...buka, channel: 'chrome' }).catch(() => chromium.launch({ ...buka, channel: 'msedge' }));

const catatan = [];
const cek = (ya, nama) => { catatan.push({ ya: Boolean(ya), nama }); console.log(`${ya ? 'lulus' : 'GAGAL'}  ${nama}`); };

/** Halaman baru yang ikut mencatat galat JavaScript dan jawaban 500. */
async function halaman(lebar = 390, konteks) {
  const c = konteks ?? await peramban.newContext({ viewport: { width: lebar, height: lebar < 700 ? 844 : 900 }, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await c.newPage();
  p.setDefaultTimeout(12_000);
  p.on('pageerror', (e) => cek(false, `galat JavaScript di ${p.url()}: ${e.message}`));
  p.on('response', (r) => { if (r.status() >= 500) cek(false, `jawaban ${r.status()} dari ${r.url()}`); });
  return p;
}
const ke = (p, jalur) => p.goto(alamat + jalur);
const tekan = (p, nama) => p.getByRole('button', { name: nama, exact: typeof nama === 'string' }).filter({ visible: true }).first().click();
const ada = (p, teks) => p.getByText(teks).filter({ visible: true }).first().waitFor().then(() => true, () => false);
/** '/rt' harus persis, '/warga/nota/*' boleh diikuti apa saja. */
const diAlamat = (p, pola) => p.waitForURL((u) => (pola.endsWith('*') ? u.pathname.includes(pola.slice(0, -1)) : u.pathname === pola)).then(() => true, () => false);
async function masuk(p, akun, sandi, tuju) {
  await ke(p, '/masuk');
  await p.getByLabel('Nama akun').fill(akun);
  await p.getByLabel('Kata sandi', { exact: true }).fill(sandi);
  await tekan(p, 'Masuk');
  return diAlamat(p, tuju);
}
async function pindahWaktu(p, nama) {
  await tekan(p, /^Atur ruang contoh/);
  await Promise.all([p.waitForResponse((r) => r.request().method() === 'POST' && r.ok()), p.getByRole('button', { name: nama }).click()]);
  await p.getByRole('dialog').waitFor({ state: 'hidden' });
}
const periksaAxe = async (p) => {
  await p.evaluate(axe.source);
  const a = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }));
  return a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).join(' ; ')}`);
};

const KELOMPOK = {
  /** Cerita utama: Mbak Sari menandai, Pak Slamet menimbang, Bu Ningsih melihat hasilnya. */
  async utama() {
    const p = await halaman();
    await ke(p, '/coba');
    await p.locator('button[value=warga]').click();
    cek(await diAlamat(p, '/warga'), 'ruang contoh terbuka tanpa mendaftar');
    await tekan(p, 'Ada barang');
    await tekan(p, 'Tambah satu kantong'); await tekan(p, 'Tambah satu kantong');
    for (const j of ['Kardus', 'Botol plastik', 'Besi']) await p.getByRole('dialog').getByText(j, { exact: true }).click();
    await p.getByRole('dialog').locator('button').filter({ hasText: /^(Tandai|Simpan)/ }).click();
    cek(await ada(p, 'kantong ditandai'), 'warga menandai tiga kantong');
    await tekan(p, 'Maju ke Rabu pagi');
    cek(await diAlamat(p, '/pengepul'), 'waktu maju ke Rabu pagi sebagai pengepul');
    await tekan(p, 'Tiba di Gang Melati');
    cek(await diAlamat(p, '/pengepul/gang/*'), 'pengepul mencatat tiba');
    // Rumah berikutnya tampil sebagai kartu, rumah lain sebagai baris.
    const barisSari = p.getByRole('link', { name: /No\. 7, Mbak Sari/ });
    await (await barisSari.count() ? barisSari.first() : p.getByRole('link', { name: 'Timbang' }).first()).click();
    await diAlamat(p, '/timbang/*');
    cek(await ada(p, 'No. 7, Mbak Sari'), 'layar timbang terbuka untuk rumah yang benar');
    for (const [j, kg] of [['Kardus', '4'], ['Botol plastik', '1,5'], ['Besi', '2']]) await p.getByLabel(new RegExp(`^${j}`)).fill(kg);
    cek(await ada(p, 'Rp17.000'), 'total dihitung sambil mengetik: 4 + 1,5 + 2 kg = Rp17.000');
    await p.getByLabel(/^Kardus/).fill('empat');
    cek(await p.getByRole('button', { name: 'Simpan nota dan bayar' }).isDisabled(), 'berat yang bukan angka tidak bisa disimpan');
    await p.getByLabel(/^Kardus/).fill('4');
    await tekan(p, 'Simpan nota dan bayar');
    cek(await ada(p, 'Serahkan ke Mbak Sari'), 'nota tersimpan dan uangnya disebut');
    await tekan(p, 'Lihat notanya');
    cek(await diAlamat(p, '/warga/nota/*') && await ada(p, 'Rp17.000'), 'nota yang sama muncul di akun warga');
    await tekan(p, 'Jadi Bu Ningsih');
    cek(await diAlamat(p, '/rt'), 'pengelola RT membuka jadwal minggu ini');
    await p.context().close();
  },

  /** RT sungguhan dari nol: daftar, pengepul, gang, jadwal, lalu warga mendaftar dengan kode. */
  async rtBaru() {
    const p = await halaman(1280);
    const unik = Math.random().toString(36).slice(2, 8);
    await ke(p, '/daftar/rt');
    for (const [l, v] of [['Nama wilayah', 'RT 09 Uji'], ['Kota', 'Surabaya'], ['Nama panggilanmu', 'Bu Uji'], ['Nama akun', `rt.${unik}`], ['Kata sandi', 'sandi-uji-1']]) await p.getByLabel(l, { exact: true }).fill(v);
    await tekan(p, 'Daftarkan RT');
    cek(await diAlamat(p, '/rt'), 'RT baru mendaftar');
    cek(await ada(p, /0 dari 5 langkah/), 'RT baru dipandu lima langkah');
    await ke(p, '/rt/petugas');
    await tekan(p, 'Tambah pengepul');
    for (const [l, v] of [['Nama panggilan', 'Pak Uji'], ['Nama akun', `pak.${unik}`], ['Kata sandi awal', 'sandi-uji-2']]) await p.getByRole('dialog').getByLabel(l).fill(v);
    await tekan(p, 'Buat akun');
    cek(await ada(p, 'Pak Uji'), 'pengelola membuat akun pengepul');
    await ke(p, '/rt/gang');
    await tekan(p, 'Tambah gang');
    await p.getByLabel('Nama gang').fill('Gang Uji');
    await p.getByLabel('Jumlah rumah').fill('10');
    await p.getByRole('dialog').getByRole('button', { name: 'Tambah gang' }).click();
    await p.getByRole('dialog').waitFor({ state: 'hidden' });
    await tekan(p, /^Atur Gang Uji/);
    const lusa = ((new Date(Date.now() + 7 * 3600e3).getUTCDay() + 1) % 7) + 1;
    await p.getByRole('dialog').getByRole('tab', { name: 'Jadwal' }).click();
    await p.getByRole('dialog').getByText(['', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][lusa], { exact: true }).click();
    await tekan(p, 'Simpan jadwal');
    await p.getByRole('dialog').waitFor({ state: 'hidden' });
    cek(await ada(p, 'Pak Uji'), 'jadwal tetap terpasang');
    await p.reload();
    await tekan(p, /^Atur Gang Uji/);
    await tekan(p, 'Salin pengingat untuk grup WA');
    const salinan = await p.evaluate(() => navigator.clipboard.readText());
    cek(/Gang Uji/.test(salinan) && /Pak Uji/.test(salinan), 'teks pengingat WA tersalin');
    const kode = (await p.getByRole('dialog').locator('b.select-all').textContent()).trim();

    const w = await halaman();
    await ke(w, `/daftar?kode=${kode}&rumah=5`);
    cek(await ada(w, 'Gang Uji'), 'kode gang dikenali di halaman daftar');
    cek(await w.getByLabel('Nomor rumah').inputValue() === '5', 'nomor rumah dari QR stiker langsung terisi');
    for (const [l, v] of [['Nama panggilan', 'Warga Uji'], ['Nomor rumah', '11'], ['Nama akun', `w.${unik}`], ['Kata sandi', 'sandi-uji-3']]) await w.getByLabel(l, { exact: true }).fill(v);
    await tekan(w, 'Daftar');
    cek(await ada(w, /sampai 10/), 'nomor rumah di luar gang ditolak');
    await w.getByLabel('Nomor rumah').fill('3');
    await w.getByLabel('Kata sandi', { exact: true }).fill('sandi-uji-3');
    await tekan(w, 'Daftar');
    cek(await diAlamat(w, '/warga'), 'warga mendaftar dengan kode gang');
    await tekan(w, 'Minggu ini kosong');
    cek(await ada(w, 'Kamu menulis kosong'), 'warga bisa menulis kosong');
    await ke(w, '/rt');
    cek(await diAlamat(w, '/warga'), 'warga tidak bisa membuka halaman pengelola');

    const s = await halaman();
    cek(await masuk(s, `pak.${unik}`, 'sandi-uji-2', '/pengepul') && await ada(s, 'Gang Uji'), 'pengepul baru masuk dan melihat gangnya');
    const t = await halaman();
    await masuk(t, `pak.${unik}`, 'sandi-salah', '/masuk');
    cek(await ada(t, /belum cocok/), 'kata sandi salah ditolak');
    await Promise.all([p, w, s, t].map((x) => x.context().close()));
  },

  /** Akun juri, pengganti pengepul, dan nota yang dipersoalkan. */
  async laporan() {
    const p = await halaman(1280);
    cek(await masuk(p, 'juri.pengelola', 'hiclean2027', '/rt'), 'akun juri bisa masuk');
    await tekan(p, 'Pilih pengganti');
    await p.getByRole('dialog').getByRole('listitem').getByRole('button').first().click();
    cek(await ada(p, /bertugas, warga sudah bisa melihatnya/), 'pengganti ditunjuk');
    await ke(p, '/rt/laporan');
    await p.getByLabel('Hasil pemeriksaan').first().fill('Sudah ditimbang ulang, selisihnya dibayar.');
    await tekan(p, 'Kirim jawaban');
    cek(await ada(p, 'Sudah ditimbang ulang, selisihnya dibayar.'), 'laporan warga dijawab');
    await ke(p, '/rt/riwayat');
    const [unduhan] = await Promise.all([p.waitForEvent('download'), p.getByRole('link', { name: 'Unduh CSV' }).click()]);
    cek(unduhan.suggestedFilename().endsWith('.csv'), `riwayat terunduh sebagai ${unduhan.suggestedFilename()}`);
    await unduhan.saveAs(`${HASIL}/riwayat.csv`);

    const w = await halaman();
    await ke(w, '/coba'); await w.locator('button[value=warga]').click(); await diAlamat(w, '/warga');
    await ke(w, '/warga/nota');
    await w.locator('a[href^="/warga/nota/"]').first().click(); await diAlamat(w, '/warga/nota/*');
    await tekan(w, 'Ada yang tidak cocok');
    await w.getByRole('dialog').getByText('Beratnya', { exact: true }).click();
    await w.getByLabel('Ceritakan singkat').fill('Kardusnya 5 kg');
    await tekan(w, 'Kirim ke pengelola RT');
    cek(await ada(w, 'Laporanmu sedang diperiksa'), 'warga melaporkan nota yang tidak cocok');
    await Promise.all([p, w].map((x) => x.context().close()));
  },

  /** Janji utamanya: gang tanpa tanda tetap didatangi, dan hari yang terlewat tercatat. */
  async lewat() {
    const p = await halaman();
    await masuk(p, 'juri.pengepul', 'hiclean2027', '/pengepul');
    await pindahWaktu(p, /^Rabu pagi/);
    await ke(p, '/pengepul');
    cek(await ada(p, 'Tetap lewat'), 'gang tanpa tanda tetap ada di rute');
    await tekan(p, 'Tiba di Gang Melati'); await diAlamat(p, '/pengepul/gang/*');
    await tekan(p, 'Catat rumah tanpa akun');
    await p.getByRole('dialog').getByLabel('Nomor rumah').fill('13'); await p.getByRole('dialog').getByLabel('Nama panggilan').fill('Bu Warsi');
    await tekan(p, 'Lanjut menimbang');
    cek(await diAlamat(p, '/timbang/*') && await ada(p, 'No. 13, Bu Warsi'), 'rumah tanpa akun tetap bisa ditimbang');
    await p.getByLabel(/^Kardus/).fill('2'); await tekan(p, 'Simpan nota dan bayar');
    cek(await ada(p, 'Serahkan ke Bu Warsi'), 'nota rumah tanpa akun tersimpan');
    await p.getByRole('link', { name: 'Kembali ke daftar rumah' }).click(); await diAlamat(p, '/pengepul/gang/*');
    await tekan(p, 'Selesai di Gang Melati'); await tekan(p, 'Tutup gang ini');
    cek(await diAlamat(p, '/pengepul'), 'gang ditutup');

    const w = await halaman();
    await ke(w, '/coba'); await w.locator('button[value=warga]').click(); await diAlamat(w, '/warga');
    await pindahWaktu(w, /^Kamis pagi/);
    await ke(w, '/warga/riwayat');
    cek(await ada(w, 'Tidak datang'), 'hari tanpa kedatangan terbaca "Tidak datang"');
    await Promise.all([p, w].map((x) => x.context().close()));
  },

  /** Yang baru di lapangan: kepastian petugas, bantu angkat, peta, rumah dilewati, kas, pengumuman, kerja sama. */
  async lapangan() {
    const p = await halaman();
    await masuk(p, 'juri.pengepul', 'hiclean2027', '/pengepul');
    await tekan(p, 'Ya, aku datang');
    cek(await ada(p, 'Ternyata tidak bisa') || await ada(p, /sudah memastikan|sudah tahu/), 'pengepul memastikan datang');
    await ke(p, '/pengepul/rute');
    await p.getByRole('button', { name: /Gang Kenanga/ }).first().click();
    cek(await ada(p, /08\.00 \|/), 'label gang di peta memilih perhentian');
    await p.getByRole('button', { name: 'Lihat dari atas' }).click();
    cek(await p.getByRole('button', { name: 'Lihat miring' }).isVisible(), 'sudut peta bisa diganti');
    const warnaPeta = await p.locator('canvas').first().evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4004) s.add(`${d[i]},${d[i + 1]},${d[i + 2]}`); return s.size; });
    cek(warnaPeta > 8, `peta benar-benar tergambar (${warnaPeta} warna)`);

    const w = await halaman();
    await ke(w, '/coba'); await w.locator('button[value=warga]').click(); await diAlamat(w, '/warga');
    await tekan(w, 'Ada barang');
    const d = w.getByRole('dialog');
    await d.getByText('Kardus', { exact: true }).click();
    const bantu = d.getByText(/Bantu angkat/).first();
    if (await bantu.count()) await bantu.click();
    await d.locator('button').filter({ hasText: /^(Tandai|Simpan)/ }).click();
    cek(await ada(w, 'kantong ditandai'), 'warga menandai dan meminta bantu angkat');
    await tekan(w, 'Maju ke Rabu pagi'); await diAlamat(w, '/pengepul');
    await tekan(w, 'Tiba di Gang Melati'); await diAlamat(w, '/pengepul/gang/*');
    cek(await ada(w, /angkat/i), 'permintaan bantu angkat sampai ke pengepul');

    const r = await halaman(1280);
    await ke(r, '/coba'); await r.locator('button[value=pengelola]').click(); await diAlamat(r, '/rt');
    await tekan(r, 'Lihat');
    const sebelum = await r.getByRole('dialog').getByRole('listitem').count();
    await r.getByRole('dialog').getByRole('button', { name: /^Terima uang dari/ }).first().click();
    await r.waitForFunction((n) => document.querySelectorAll('dialog[open] li').length === n - 1, sebelum).catch(() => {});
    cek(await r.getByRole('dialog').getByRole('listitem').count() === sebelum - 1, 'uang kas diterima dan keluar dari daftar tunggu');
    await ke(r, '/rt/gang');
    await tekan(r, 'Tulis');
    await r.getByRole('dialog').locator('textarea').fill('Sabtu ada kerja bakti, kumpul pukul 06.00.');
    await r.getByRole('dialog').locator('button[type=submit]').click();
    cek(await ada(r, 'Sabtu ada kerja bakti, kumpul pukul 06.00.'), 'pengumuman terpasang');

    const m = await halaman();
    await ke(m, '/mitra?segmen=pemda');
    for (const [l, v] of [['Nama', 'Bu Uji'], ['Kawasan atau instansi', 'Dinas Uji'], ['Nomor WA atau email', 'x']]) await m.getByLabel(l, { exact: true }).fill(v);
    await tekan(m, 'Kirim permintaan');
    cek(await ada(m, /bisa dihubungi/), 'kontak yang terlalu pendek ditolak');
    await m.getByLabel('Nomor WA atau email', { exact: true }).fill('uji@contoh.id');
    await tekan(m, 'Kirim permintaan');
    cek(await ada(m, 'Permintaanmu tersimpan'), 'permintaan kerja sama tersimpan');
    await ke(m, '/cara-kerja');
    cek(new URL(m.url()).pathname === '/', 'alamat lama diarahkan ke halaman depan');
    await Promise.all([p, w, r, m].map((x) => x.context().close()));
  },

  /** Halaman muka: bilah yang berubah saat digulir, menu HP, panggung peran, dan semua fotonya. */
  async muka() {
    const [p, h] = await Promise.all([halaman(1280), halaman(390)]);
    await ke(p, '/');
    const pil = p.locator('header > div').first();
    const lebar = async () => (await pil.boundingBox()).width;
    const semula = await lebar();
    await p.evaluate(() => scrollTo(0, innerHeight * 1.5));
    await p.waitForFunction((l) => document.querySelector('header > div').getBoundingClientRect().width < l - 100, semula).catch(() => {});
    cek(await lebar() < semula - 100, 'bilah atas menyusut menjadi pil setelah digulir');
    cek(await p.locator('header a[aria-current=location]').innerText() === 'Cara kerja', 'menu menandai bagian yang sedang dibaca');
    await p.locator('#aplikasi').getByRole('button', { name: 'Pengelola RT', exact: true }).click();
    await p.waitForFunction(() => document.querySelector('#aplikasi button[aria-pressed=true]')?.textContent === 'Pengelola RT').catch(() => {});
    cek(await p.locator('#aplikasi button[aria-pressed=true]').innerText() === 'Pengelola RT', 'panggung peran berpindah ke pengelola');
    await p.getByRole('button', { name: 'Tempel posternya' }).click();
    cek(await ada(p, /memindai kode QR/), 'langkah pengelola RT bisa dibuka');
    for (let y = 0; y < await p.evaluate(() => document.documentElement.scrollHeight); y += 800) { await p.evaluate((t) => scrollTo(0, t), y); await p.waitForTimeout(120); }
    await p.waitForFunction(() => [...document.images].every((g) => g.complete)).catch(() => {});
    const rusak = await p.evaluate(() => [...document.images].filter((g) => g.getClientRects().length && !g.naturalWidth).map((g) => g.src));
    cek(!rusak.length, `semua gambar halaman muka termuat ${rusak.join(' ')}`);

    await ke(h, '/');
    await tekan(h, 'Buka menu');
    await h.locator('#menu-hp').getByRole('link', { name: 'Tentang' }).click();
    cek(await diAlamat(h, '/tentang'), 'menu HP membuka halaman lain');
    cek(await h.getByRole('button', { name: 'Buka menu' }).isVisible(), 'menu HP tertutup setelah pindah halaman');
    await Promise.all([p, h].map((x) => x.context().close()));
  },

  /** Setiap layar pada empat lebar: tidak meluber, tidak ada tautan mati, lolos pemeriksaan axe (WCAG AA). */
  async tampilan() {
    const umum = ['/', '/masuk', '/daftar', '/daftar/rt', '/coba', '/paket', '/mitra', '/tentang', '/privasi', '/ketentuan', '/kredit', '/tidak-ada'];
    const peran = {
      warga: ['/warga', '/warga/nota', '/warga/gang', '/warga/riwayat', '/warga/akun'],
      pengepul: ['/pengepul', '/pengepul/rute', '/pengepul/rekap', '/pengepul/harga', '/pengepul/akun'],
      pengelola: ['/rt', '/rt/gang', '/rt/petugas', '/rt/riwayat', '/rt/harga', '/rt/warga', '/rt/laporan', '/rt/akun'],
    };
    const tautan = new Set();
    await Promise.all([['umum', umum], ...Object.entries(peran)].map(async ([siapa, jalur]) => {
      const p = await halaman(1280);
      if (siapa !== 'umum') { await ke(p, '/coba'); await p.locator(`button[value=${siapa}]`).click(); await p.waitForURL((u) => u.pathname !== '/coba'); }
      if (siapa === 'pengepul') { await pindahWaktu(p, /^Rabu pagi/); await ke(p, '/pengepul'); await tekan(p, 'Tiba di Gang Melati'); await diAlamat(p, '/pengepul/gang/*'); }
      const antre = [...jalur]; const sudah = new Set();
      const masalah = [];
      while (antre.length) {
        const j = antre.shift(); if (sudah.has(j)) continue; sudah.add(j);
        const r = await ke(p, j);
        if (r.status() !== (j === '/tidak-ada' ? 404 : 200)) masalah.push(`${j} menjawab ${r.status()}`);
        for (const lebar of [360, 768, 1280, 1920]) {
          await p.setViewportSize({ width: lebar, height: 900 });
          await p.waitForTimeout(120);
          const lebih = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (lebih > 0) masalah.push(`${j} meluber ${lebih}px pada ${lebar}`);
          if (lebar === 360 || lebar === 1280) {
            for (const v of await periksaAxe(p)) masalah.push(`${j} ${lebar} ${v}`);
          }
        }
        // Tautan di dalam aplikasi ikut dibuka sekali, satu contoh untuk setiap pola alamat.
        for (const h of await p.locator('a[href^="/"]').evaluateAll((e) => e.map((x) => x.getAttribute('href').split('#')[0]))) {
          const pola = h.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '*').split('?')[0];
          // Halaman publik diperiksa oleh kelompok umum, jadi tidak diulang untuk tiap peran.
          const milik = siapa === 'umum' || h.startsWith(peran[siapa][0]) || /^\/(poster|stiker)\//.test(h);
          if (!h || !milik || h.includes('/unduh') || tautan.has(siapa + pola)) continue;
          tautan.add(siapa + pola); if (!sudah.has(h) && !jalur.includes(h)) antre.push(h);
        }
      }
      const lembar = { warga: ['/warga', 'Ada barang'], pengelola: ['/rt/gang', /^Atur Gang Melati/], pengepul: ['/pengepul', /^Atur ruang contoh/] }[siapa];
      if (lembar) {
        await p.setViewportSize({ width: 390, height: 844 });
        await ke(p, lembar[0]);
        await p.getByRole('button', { name: lembar[1] }).filter({ visible: true }).first().focus();
        await p.keyboard.press('Enter');
        const dialog = p.getByRole('dialog');
        await dialog.waitFor();
        for (const v of await periksaAxe(p)) masalah.push(`lembar ${siapa} ${v}`);
        await p.screenshot({ path: `${HASIL}/lembar-${siapa}.png` });
        await p.keyboard.press('Escape');
        if (!(await dialog.waitFor({ state: 'hidden' }).then(() => true, () => false))) masalah.push(`lembar ${siapa} tidak tertutup dengan Escape`);
        if (!(await p.evaluate(() => document.activeElement?.tagName === 'BUTTON'))) masalah.push(`fokus tidak kembali ke tombol setelah lembar ${siapa} ditutup`);
      }
      masalah.forEach((m) => cek(false, m));
      cek(!masalah.length, `${sudah.size} layar ${siapa} rapi pada 360, 768, 1280, dan 1920 piksel, axe bersih`);
      await p.context().close();
    }));
  },
};

const pilih = process.argv.slice(2).filter((k) => KELOMPOK[k]);
await Promise.all((pilih.length ? pilih : Object.keys(KELOMPOK)).map((k) => KELOMPOK[k]().catch(async (e) => { await Promise.all(peramban.contexts().flatMap((c) => c.pages()).map((x, i) => x.screenshot({ path: `${HASIL}/gagal-${k}-${i}.png` }).catch(() => {}))); cek(false, `${k} berhenti: ${e.message.split('\n').slice(0, 4).join(' ')}`); })));
await peramban.close();
if (server) { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/t', '/f']); else server.kill(); await rm(DATA, { recursive: true, force: true, maxRetries: 5 }).catch(() => {}); }
const gagal = catatan.filter((c) => !c.ya);
console.log(`\n${catatan.length - gagal.length} lulus, ${gagal.length} gagal, ${Math.round((Date.now() - mulai) / 1000)} detik`);
process.exit(gagal.length ? 1 : 0);

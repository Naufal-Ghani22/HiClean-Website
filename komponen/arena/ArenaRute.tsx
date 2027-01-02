'use client';
import { ArrowsOut, CaretLeft, CaretRight, Cube, MapTrifold, Minus, NavigationArrow, Pause, Play, Plus } from '@phosphor-icons/react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { diJalur, posisiKini, susunJalur, tataGang, titikUtama, UKURAN, type GangArena, type RumahTata, type RuteArena, type StatusTitik, type Titik } from '@/lib/arena';
import { lencana } from '../dasar/gaya';
import { ATAS, gambarAdegan, MIRING, pasKe, proyeksi, WARNA_RUTE, type Kamera } from './gambar';

const LABEL: Record<StatusTitik, string> = { menunggu: 'Menunggu', tiba: 'Sedang di sini', selesai: 'Selesai', berhalangan: 'Berhalangan', tidak_datang: 'Tidak datang' };
const RUPA = { menunggu: 'netral', tiba: 'baik', selesai: 'selesai', berhalangan: 'perhatian', tidak_datang: 'gawat' } as const;
const RUMAH: Record<RumahTata['status'], string> = { menandai: 'ada barang', selesai: 'sudah ditimbang', lewat: 'dilewati', terdaftar: 'belum menandai', kosong: 'belum punya akun' };
/** Denah yang bangkit dari datar hanya diputar sekali selama tab dibuka. Setelah itu langsung tampil. */
let sudahBangkit = false;
const halus = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const campur = (a: Kamera, b: Kamera, t: number): Kamera => ({ tumbuh: (a.tumbuh ?? 1) + ((b.tumbuh ?? 1) - (a.tumbuh ?? 1)) * t,
  x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, skala: a.skala * (b.skala / a.skala) ** t, putar: a.putar + (b.putar - a.putar) * t, miring: a.miring + (b.miring - a.miring) * t,
});

interface Isi {
  gang: GangArena[]; rute: RuteArena[];
  /** Kalimat pengganti gambar untuk pembaca layar. */
  keterangan: string;
  /** Kamera dibuka di gang ini, bukan di seluruh rute. */
  fokus?: string;
  sasaran?: { gang: string; no: number } | null;
  tinggi?: string; teksAksi?: string; kartu?: boolean; children?: ReactNode;
  /** Peta mengisi seluruh wadahnya, dipakai di halaman Rute. */
  penuh?: boolean; kepala?: ReactNode;
}

const tampil = (el: HTMLElement, ya: boolean) => { const v = ya ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; };

/** Arena rute: denah gang yang bisa dimiringkan, digeser, dan diputar sebagai pratinjau perjalanan. */
export function ArenaRute({ gang, rute, keterangan, fokus, sasaran = null, tinggi = 'h-[340px] sm:h-[420px]', teksAksi = 'Buka daftar rumah', kartu = true, penuh = false, kepala, children }: Isi) {
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const pin = useRef(new Map<string, HTMLElement>());
  const tata = useMemo(() => tataGang(gang), [gang]);
  const jalur = useMemo(() => rute.map((r) => susunJalur(tata, r.titik.map((t) => t.gang))), [tata, rute]);
  const henti = useMemo(() => rute.flatMap((r, i) => r.titik.map((t, n) => ({ ...t, rute: i, urut: n + 1, petugas: r.nama }))), [rute]);
  const awal = useMemo(() => {
    if (fokus) { const i = henti.findIndex((h) => h.gang === fokus); if (i >= 0) return i; }
    const i = rute.findIndex((r) => r.titik.some((t) => t.status === 'tiba'));
    const pakai = Math.max(0, i);
    return rute[pakai] ? henti.findIndex((h) => h.rute === pakai) + titikUtama(rute[pakai].titik) : 0;
  }, [fokus, henti, rute]);

  const [pilih, setPilih] = useState(awal);
  const [tigaD, setTigaD] = useState(true);
  const [putar, setPutar] = useState(false);
  const [siap, setSiap] = useState(false);
  const [intip, setIntip] = useState<{ gang: string; no: number; teks: string } | null>(null);
  const sorot = useRef<{ gang: string; no: number; naik: number; ke: number } | null>(null);
  const label = useRef<HTMLDivElement>(null);
  const kini = henti[Math.min(pilih, henti.length - 1)];
  const redup = useMemo(() => { const ikut = new Set(henti.map((h) => h.gang)); return new Set(gang.filter((g) => !ikut.has(g.id)).map((g) => g.id)); }, [gang, henti]);

  // Semua yang berubah tiap bingkai disimpan di ref supaya React tidak ikut menggambar ulang.
  const k = useRef<Kamera>({ x: 0, y: 0, skala: 2, ...MIRING });
  const layar = useRef({ lebar: 0, tinggi: 0 });
  const gerak = useRef<{ dari: Kamera; ke: Kamera; mulai: number; lama: number } | null>(null);
  const jarak = useRef<number[]>([]);
  const tuju = useRef<number[]>([]);
  const pratinjau = useRef<{ mulai: number; rute: number } | null>(null);
  const bingkai = useRef(0);
  const terlihat = useRef(true);
  const sunyi = useRef(false);
  const ukuran = useRef<{ pin: Map<string, number>; halang: { x0: number; x1: number; y0: number; y1: number }[] | null }>({ pin: new Map(), halang: null });

  const lukis = useCallback(() => {
    const c = kanvas.current; const g = c?.getContext('2d');
    if (!c || !g || !layar.current.lebar) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Denyut hanya berarti satu hal: petugas sedang berada di gang, atau pratinjau sedang diputar.
    const berdenyut = !sunyi.current && (pratinjau.current || henti.some((h) => h.status === 'tiba'));
    const s = sasaran && tata.gang.get(sasaran.gang)?.rumah.find((r) => r.no === sasaran.no);
    gambarAdegan(g, k.current, layar.current, {
      tata, redup, sorot: sorot.current, sasaran: s ?? null, denyut: berdenyut ? (performance.now() / 1000) % 1000 : 0,
      rute: jalur.map((j, i) => ({
        jalur: j, jarak: jarak.current[i] ?? 0, warna: WARNA_RUTE[i % WARNA_RUTE.length]!,
        muatan: pratinjau.current ? (jarak.current[i] ?? 0) > (j.henti[0]?.ujung ?? 0) : rute[i]!.titik.some((t) => t.status === 'selesai' || t.status === 'tiba'),
        sembunyi: rute[i]!.titik.every((t) => t.status === 'berhalangan' || t.status === 'tidak_datang'),
      })),
    });
    const p = proyeksi(k.current, layar.current);
    const taruh: { x: number; y: number; l: number }[] = [];
    const ln = layar.current.lebar;
    // Ukuran label dan tombol dibaca sekali saja, supaya peramban tidak menghitung tata letak di tiap bingkai.
    const halang = ukuran.current.halang ??= [...(kotak.current?.querySelectorAll<HTMLElement>('[data-halang]') ?? [])].map((e) => ({ x0: e.offsetLeft - 6, x1: e.offsetLeft + e.offsetWidth + 6, y0: e.offsetTop - 4, y1: e.offsetTop + e.offsetHeight + 4 }));
    // Gang yang dipilih ditaruh lebih dulu, label lain menyingkir ke atas atau ke bawahnya.
    const urut = [...pin.current].sort((a, b) => Number(b[1].ariaPressed === 'true') - Number(a[1].ariaPressed === 'true'));
    for (const [id, el] of urut) {
      const [jenis, kunci] = id.split(':') as [string, string];
      if (jenis === 'gang') {
        const q = tata.gang.get(kunci)!;
        const t = p(q.tengah.x, q.tengah.y, 9);
        const terlihatKah = t[0] > -30 && t[0] < ln + 30 && t[1] > 20 && t[1] < layar.current.tinggi;
        if (!terlihatKah) { tampil(el, false); continue; }
        let l = ukuran.current.pin.get(kunci);
        if (!l) { l = el.offsetWidth; ukuran.current.pin.set(kunci, l); }
        let x = Math.max(l / 2 + 8, Math.min(ln - l / 2 - 8, t[0]));
        let y = Math.max(44, t[1] - 4);
        let muat = false;
        for (let n = 0; n < 7 && !muat; n++) {
          const h = halang.find((r) => x - l / 2 < r.x1 && x + l / 2 > r.x0 && y - 32 < r.y1 && y > r.y0);
          const o = h ? null : taruh.find((r) => Math.abs(r.x - x) < (r.l + l) / 2 + 4 && Math.abs(r.y - y) < 36);
          if (h) { if (h.x0 > ln / 2) x = h.x0 - l / 2; else y = h.y0 < layar.current.tinggi / 2 ? h.y1 + 32 : h.y0; } else if (o) y = o.y + (y >= o.y && o.y + 40 < layar.current.tinggi ? 36 : -36); else muat = true;
        }
        // Lebih baik tidak tampil daripada tertutup separuh. Gangnya tetap bisa dipilih lewat tombol panah.
        if (!muat || x - l / 2 < 0 || y < 32) { tampil(el, false); continue; }
        tampil(el, true);
        taruh.push({ x, y, l });
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      } else { const i = Number(kunci); const m = diJalur(jalur[i]!, jarak.current[i] ?? 0); const t = p(m.x, m.y, 0); el.style.transform = `translate(${t[0].toFixed(1)}px, ${(t[1] + 15).toFixed(1)}px) translate(-50%, 0)`; }
    }
    const so = sorot.current;
    if (so && label.current) { const r = tata.gang.get(so.gang)?.rumah.find((x) => x.no === so.no); if (r) { const t = p(r.x, r.y, 9.5); label.current.style.transform = `translate(${t[0].toFixed(1)}px, ${(t[1] - 6).toFixed(1)}px) translate(-50%, -100%)`; } }
    return berdenyut;
  }, [henti, jalur, redup, rute, sasaran, tata]);

  const jalankan = useCallback(() => {
    if (bingkai.current) return;
    const langkah = (w: number) => {
      bingkai.current = 0;
      let lagi = false;
      const gr = gerak.current;
      if (gr) {
        const t = Math.min(1, (w - gr.mulai) / gr.lama);
        k.current = campur(gr.dari, gr.ke, halus(Math.max(0, t)));
        if (t >= 1) gerak.current = null; else lagi = true;
      }
      const so = sorot.current;
      if (so && Math.abs(so.ke - so.naik) > 0.01) { so.naik += (so.ke - so.naik) * (sunyi.current ? 1 : 0.24); lagi = true; } else if (so && so.ke === 0) sorot.current = null;
      const pr = pratinjau.current;
      if (pr) {
        const j = jalur[pr.rute]!;
        const lama = 2600 * Math.max(1, j.henti.length) + 1200;
        const t = Math.min(1, (w - pr.mulai) / lama);
        jarak.current[pr.rute] = j.total * t;
        const n = j.henti.findIndex((h) => jarak.current[pr.rute]! < h.keluar);
        const mulaiRute = henti.findIndex((h) => h.rute === pr.rute);
        setPilih(mulaiRute + (n < 0 ? j.henti.length - 1 : n));
        if (t >= 1) { pratinjau.current = null; setPutar(false); } else lagi = true;
      } else {
        tuju.current.forEach((ke, i) => {
          const d = ke - (jarak.current[i] ?? 0);
          if (Math.abs(d) < 0.3) jarak.current[i] = ke; else { jarak.current[i] = (jarak.current[i] ?? 0) + d * 0.055; lagi = true; }
        });
      }
      const berdenyut = lukis();
      if ((lagi || berdenyut) && terlihat.current) bingkai.current = requestAnimationFrame(langkah);
    };
    bingkai.current = requestAnimationFrame(langkah);
  }, [henti, jalur, lukis]);

  const keKamera = useCallback((ke: Kamera, lama = 650) => {
    if (sunyi.current || !lama) { k.current = ke; gerak.current = null; } else gerak.current = { dari: k.current, ke, mulai: performance.now(), lama };
    jalankan();
  }, [jalankan]);

  const bingkaiRute = useCallback((sudut: { putar: number; miring: number }) => {
    const l = layar.current;
    const titik: Titik[] = [];
    const ikut = henti.length ? henti.map((h) => h.gang) : gang.map((g) => g.id);
    for (const id of ikut) { const q = tata.gang.get(id); if (q) titik.push({ x: q.mulut.x, y: q.y - 15 }, { x: q.ujung.x, y: q.y - 15 }, { x: q.mulut.x, y: q.y + 15 }, { x: q.ujung.x, y: q.y + 15 }); }
    titik.push({ x: tata.pangkal.x, y: tata.pangkal.y - 4 });
    return pasKe(titik, sudut, l, { atas: 62, bawah: 40, sisi: 16, kanan: 46 });
  }, [gang, henti, tata]);
  const bingkaiGang = useCallback((id: string, sudut: { putar: number; miring: number }) => {
    const q = tata.gang.get(id);
    if (!q) return bingkaiRute(sudut);
    return pasKe([{ x: q.mulut.x - q.sisi * 8, y: q.y - 15 }, { x: q.ujung.x, y: q.y - 15 }, { x: q.mulut.x - q.sisi * 8, y: q.y + 15 }, { x: q.ujung.x, y: q.y + 15 }], sudut, layar.current, { atas: 58, bawah: 40, sisi: 14, kanan: 46 });
  }, [bingkaiRute, tata]);

  // Ukuran kanvas mengikuti kotaknya.
  useEffect(() => {
    const el = kotak.current; const c = kanvas.current;
    if (!el || !c) return;
    sunyi.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pertama = true;
    const ukur = () => {
      const r = { width: el.clientWidth, height: el.clientHeight };
      if (!r.width || (r.width === layar.current.lebar && r.height === layar.current.tinggi)) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      layar.current = { lebar: r.width, tinggi: r.height };
      ukuran.current = { pin: new Map(), halang: null };
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      const sudut = k.current.miring > 0.4 ? MIRING : ATAS;
      k.current = fokus ? bingkaiGang(fokus, sudut) : bingkaiRute(sudut);
      gerak.current = null;
      if (pertama) {
        pertama = false; setSiap(true);
        if (!sudahBangkit && !sunyi.current) { const ke = k.current; k.current = { ...ke, ...ATAS, skala: ke.skala * 0.86, tumbuh: 0 }; keKamera({ ...ke, tumbuh: 1 }, 1100); }
        sudahBangkit = true;
      }
      jalankan();
    };
    // Lebar label berubah begitu hurufnya selesai dimuat.
    void document.fonts.ready.then(() => { ukuran.current = { pin: new Map(), halang: null }; jalankan(); });
    const ro = new ResizeObserver(ukur); ro.observe(el); ukur();
    const io = new IntersectionObserver(([e]) => { terlihat.current = !!e?.isIntersecting; if (terlihat.current) jalankan(); });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(bingkai.current); bingkai.current = 0; };
  }, [bingkaiGang, bingkaiRute, fokus, jalankan, keKamera]);

  // Data baru: mobil bergerak dari posisi lamanya ke posisi menurut catatan terbaru.
  useEffect(() => {
    tuju.current = jalur.map((j, i) => posisiKini(tata, j, rute[i]!.titik));
    if (jarak.current.length !== tuju.current.length || sunyi.current) jarak.current = [...tuju.current];
    jalankan();
  }, [jalur, rute, tata, jalankan]);
  useEffect(() => { setPilih(awal); }, [awal]);

  const pilihTitik = (i: number) => { const n = (i + henti.length) % henti.length; setPilih(n); berhenti(); keKamera(bingkaiGang(henti[n]!.gang, tigaD ? MIRING : ATAS)); };
  const berhenti = () => { if (pratinjau.current) { pratinjau.current = null; setPutar(false); } };
  const gantiSudut = () => { const ke = !tigaD; setTigaD(ke); keKamera({ ...k.current, ...(ke ? MIRING : ATAS) }, 800); };
  const perbesar = (f: number) => keKamera({ ...k.current, skala: Math.min(16, Math.max(0.8, k.current.skala * f)) }, 260);
  const mainkan = () => {
    if (putar) { berhenti(); jalankan(); return; }
    const r = kini?.rute ?? 0;
    jarak.current[r] = 0;
    pratinjau.current = { mulai: performance.now() + 500, rute: r };
    setPutar(true);
    keKamera(bingkaiRute(tigaD ? MIRING : ATAS), 500);
  };

  // Geser dengan satu jari atau mouse, cubit dengan dua jari.
  const jari = useRef(new Map<number, { x: number; y: number }>());
  const turun = (e: PointerEvent) => { tekanan.current = { x: e.clientX, y: e.clientY }; jari.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); gerak.current = null; };
  const pindah = (e: PointerEvent) => {
    const lama = jari.current.get(e.pointerId);
    if (!lama) { if (e.pointerType === 'mouse') sentuh(e); return; }
    const semua = [...jari.current.values()];
    const kam = k.current;
    if (semua.length === 2) {
      const lain = semua.find((q) => q !== lama)!;
      const f = Math.hypot(e.clientX - lain.x, e.clientY - lain.y) / Math.max(1, Math.hypot(lama.x - lain.x, lama.y - lain.y));
      kam.skala = Math.min(16, Math.max(0.8, kam.skala * f));
    }
    const bagi = semua.length;
    const rx = (e.clientX - lama.x) / kam.skala / bagi; const ry = (e.clientY - lama.y) / kam.skala / Math.cos(kam.miring) / bagi;
    const c = Math.cos(kam.putar); const s = Math.sin(kam.putar);
    kam.x = Math.min(tata.kanan + 30, Math.max(tata.kiri - 30, kam.x - (rx * c + ry * s)));
    kam.y = Math.min(tata.tinggi + 30, Math.max(-50, kam.y - (-rx * s + ry * c)));
    lama.x = e.clientX; lama.y = e.clientY;
    jalankan();
  };
  const naik = (e: PointerEvent) => {
    const a = tekanan.current; tekanan.current = null;
    jari.current.delete(e.pointerId);
    if (a && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 6) sentuh(e);
  };
  const tekanan = useRef<{ x: number; y: number } | null>(null);

  /** Rumah terdekat dari kursor atau ujung jari. Rumahnya terangkat dan keterangannya muncul. */
  const sentuh = (e: PointerEvent) => {
    const kotakKanvas = e.currentTarget.getBoundingClientRect();
    const rasio = layar.current.lebar / Math.max(1, kotakKanvas.width);
    const x = (e.clientX - kotakKanvas.left) * rasio; const y = (e.clientY - kotakKanvas.top) * rasio;
    const p = proyeksi(k.current, layar.current);
    let dekat: { gang: string; r: RumahTata; d: number } | null = null;
    for (const g of tata.gang.values()) for (const r of g.rumah) { const t = p(r.x, r.y, 4); const d = Math.hypot(t[0] - x, t[1] - y); if (d < Math.max(13, k.current.skala * UKURAN.rumah * 0.62) && (!dekat || d < dekat.d)) dekat = { gang: g.id, r, d }; }
    const lama = sorot.current;
    if (!dekat) { if (lama) { lama.ke = 0; setIntip(null); jalankan(); } return; }
    if (lama?.gang === dekat.gang && lama.no === dekat.r.no && lama.ke === 1) return;
    sorot.current = { gang: dekat.gang, no: dekat.r.no, naik: 0, ke: 1 };
    // Warga tidak menerima data tetangganya, jadi rumah lain cukup disebut nomornya.
    setIntip({ gang: dekat.gang, no: dekat.r.no, teks: dekat.r.saya ? 'rumahmu' : adaRumah ? RUMAH[dekat.r.status] : '' });
    jalankan();
  };
  const jauh = () => { if (sorot.current) { sorot.current.ke = 0; setIntip(null); jalankan(); } };

  const pasang = (id: string) => (el: HTMLElement | null) => { if (el) pin.current.set(id, el); else pin.current.delete(id); };
  const KENDALI = 'grid size-11 place-items-center bg-white text-tinta transition-colors hover:bg-embun';
  const adaRumah = gang.some((g) => g.rumah.some((r) => !r.saya));

  return (
    <section aria-label="Peta rute" className={`overflow-hidden bg-white ${penuh ? 'flex h-full flex-col lg:rounded-besar' : 'rounded-besar'}`}>
      {kepala}
      <div ref={kotak} className={`relative isolate overflow-hidden bg-[#e4eee6] select-none ${penuh ? 'min-h-0 flex-1 touch-none' : `touch-pan-y ${tinggi}`}`}>
        <canvas ref={kanvas} role="img" aria-label={keterangan} onPointerDown={turun} onPointerMove={pindah} onPointerUp={naik} onPointerCancel={naik} onPointerLeave={jauh} className="absolute inset-0 size-full cursor-grab active:cursor-grabbing" />
        <div className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${siap ? '' : 'opacity-0'}`}>
          {rute.length > 1 && rute.map((r, i) => <span key={r.id} ref={pasang(`mobil:${i}`)} className="absolute top-0 left-0 rounded-full bg-tinta px-2 py-0.5 text-[12px] font-bold whitespace-nowrap text-white">{r.nama}</span>)}
          <div ref={label} className={`absolute top-0 left-0 z-20 rounded-[10px] bg-tinta px-3 py-1.5 text-[13px] font-bold whitespace-nowrap text-white transition-opacity duration-150 ${intip ? '' : 'opacity-0'}`}>{intip && `No. ${intip.no}${intip.teks ? `, ${intip.teks}` : ''}`}</div>
          {henti.map((h, i) => {
            const ya = i === pilih;
            return (
              <button key={h.kunjungan} ref={pasang(`gang:${h.gang}`)} type="button" onClick={() => pilihTitik(i)} aria-pressed={ya}
                className={`pointer-events-auto absolute top-0 left-0 flex min-h-8 items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-[13px] leading-none font-bold whitespace-nowrap shadow-[0_3px_10px_rgb(18_36_29/0.22)] transition-colors duration-150 hover:bg-embun hover:text-tinta ${ya ? 'z-10 bg-tinta text-white' : 'bg-white text-tinta'}`}>
                <span className={`angka grid size-6 place-items-center rounded-full pt-0.5 text-[14px] ${h.status === 'selesai' ? 'bg-hutan text-white' : h.status === 'berhalangan' || h.status === 'tidak_datang' ? 'bg-bata text-white' : 'bg-pucuk text-tinta'}`}>{h.urut}</span>
                {h.nama}
              </button>
            );
          })}
        </div>

        {henti.length > 0 && (
          <button type="button" data-halang onClick={mainkan} aria-pressed={putar} className="absolute z-20 top-3 left-3 flex min-h-11 items-center gap-2 rounded-full bg-white pr-4 pl-3 text-[14px] font-bold text-tinta shadow-[0_2px_8px_rgb(18_36_29/0.16)] hover:bg-embun">
            {putar ? <Pause weight="fill" size={18} className="text-hutan" /> : <Play weight="fill" size={18} className="text-hutan" />}{putar ? 'Berhenti' : 'Putar rute'}
          </button>
        )}
        <div data-halang className="absolute top-3 right-3 z-20 grid divide-y divide-garis overflow-hidden rounded-[14px] shadow-[0_2px_8px_rgb(18_36_29/0.16)]">
          <button type="button" onClick={gantiSudut} aria-label={tigaD ? 'Lihat dari atas' : 'Lihat miring'} className={KENDALI}>{tigaD ? <MapTrifold weight="fill" size={20} /> : <Cube weight="fill" size={20} />}</button>
          <button type="button" onClick={() => perbesar(1.45)} aria-label="Perbesar" className={`${KENDALI} ${penuh ? '' : 'max-sm:hidden'}`}><Plus weight="bold" size={18} /></button>
          <button type="button" onClick={() => perbesar(1 / 1.45)} aria-label="Perkecil" className={`${KENDALI} ${penuh ? '' : 'max-sm:hidden'}`}><Minus weight="bold" size={18} /></button>
          <button type="button" onClick={() => { berhenti(); keKamera(bingkaiRute(tigaD ? MIRING : ATAS)); }} aria-label="Lihat seluruh rute" className={KENDALI}><ArrowsOut weight="bold" size={18} /></button>
        </div>
        {adaRumah && (
          <ul data-halang className="absolute bottom-3 left-3 z-20 flex flex-wrap gap-x-3 gap-y-1 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-tinta">
            {[['bg-kuning', 'Menandai'], ['bg-hutan', 'Ditimbang'], ['bg-[#dd9487]', 'Dilewati']].map(([w, n]) => <li key={n} className="flex items-center gap-1.5"><i className={`block size-3 rounded-[3px] ${w}`} />{n}</li>)}
          </ul>
        )}
      </div>

      {kartu && kini && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5" aria-live={putar ? 'off' : 'polite'}>
          <div className="min-w-0 flex-1 basis-[200px]">
            <p className="flex flex-wrap items-center gap-2"><b className="text-[18px] leading-tight">{kini.nama}</b><span className={lencana(RUPA[kini.status])}>{LABEL[kini.status]}</span></p>
            <p className="mt-1 text-[15px] text-abu">{kini.jam} | {kini.ringkas}{rute.length > 1 ? ` | ${kini.petugas}` : ''}</p>
          </div>
          {henti.length > 1 && (
            <div className="flex gap-1.5">
              <button type="button" onClick={() => pilihTitik(pilih - 1)} aria-label="Gang sebelumnya" className="grid size-11 place-items-center rounded-full bg-latar hover:bg-embun"><CaretLeft weight="bold" size={18} /></button>
              <button type="button" onClick={() => pilihTitik(pilih + 1)} aria-label="Gang berikutnya" className="grid size-11 place-items-center rounded-full bg-latar hover:bg-embun"><CaretRight weight="bold" size={18} /></button>
            </div>
          )}
          {(kini.ke || kini.peta) && (
            <div className="flex gap-2 max-sm:w-full">
              {kini.peta && <a href={kini.peta} target="_blank" rel="noopener noreferrer" aria-label={`Arahkan ke ${kini.nama} di Google Maps`} className="grid size-12 shrink-0 place-items-center rounded-sedang bg-embun text-hutan hover:bg-[#d3e7db]"><NavigationArrow weight="fill" size={20} /></a>}
              {kini.ke && <Link href={kini.ke} className="flex min-h-12 flex-1 items-center justify-center rounded-sedang gradasi-tombol px-5 font-bold whitespace-nowrap text-white transition-[background-position,transform] duration-200 active:scale-[0.975]">{teksAksi}</Link>}
            </div>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

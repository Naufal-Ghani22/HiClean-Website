import { NextResponse } from 'next/server';
import { z } from 'zod';
import { berandaWarga } from '@/lib/data/warga';
import { pengguna } from '@/lib/sesi';

const MODEL = 'gemini-2.5-flash';
const isian = z.object({ gambar: z.string().max(3_000_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/) });
const jawaban = z.object({ nama: z.array(z.string()).max(20), kantong: z.number().min(0).max(50).optional() });

/**
 * Menebak jenis barang dari foto lewat Gemini. Hanya untuk warga yang sudah masuk, dan hanya hidup kalau kuncinya dipasang.
 * Kalau gagal, jawabannya gagal. Tebakan asal akan membuat petugas membawa karung yang salah.
 */
export async function POST(req: Request) {
  const gagal = (pesan: string, status: number) => NextResponse.json({ pesan }, { status });
  const kunci = process.env.GEMINI_API_KEY;
  if (!kunci) return gagal('Tebak dari foto belum dinyalakan.', 404);
  const p = await pengguna();
  if (p?.peran !== 'warga') return gagal('Masuk dulu sebagai warga.', 401);
  const d = isian.safeParse(await req.json().catch(() => null));
  if (!d.success) return gagal('Fotonya tidak terbaca.', 400);

  const { harga } = await berandaWarga(p);
  const [kepala, data] = d.data.gambar.split(',') as [string, string];
  const perintah = `Foto ini berisi barang bekas rumah tangga. Pilih yang benar-benar terlihat dari daftar: ${harga.map((h) => h.nama).join(', ')}. Balas JSON {"nama": [nama dari daftar], "kantong": perkiraan jumlah kantong}. Kalau tidak ada yang cocok, isi nama dengan [].`;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': kunci }, signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        contents: [{ parts: [{ text: perintah }, { inline_data: { mime_type: kepala.slice(5, kepala.indexOf(';')), data } }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!r.ok) return gagal('Layanan foto sedang tidak bisa dipakai. Pilih sendiri di bawah.', 502);
    const isi = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const t = jawaban.safeParse(JSON.parse(isi.candidates?.[0]?.content?.parts?.[0]?.text ?? 'null'));
    const nama = new Set(t.success ? t.data.nama.map((n) => n.toLowerCase()) : []);
    const jenis = harga.filter((h) => nama.has(h.nama.toLowerCase())).map((h) => h.id);
    return NextResponse.json({ jenis, kantong: t.success && t.data.kantong ? Math.min(20, Math.max(1, Math.round(t.data.kantong))) : undefined });
  } catch {
    return gagal('Layanan foto sedang tidak bisa dipakai. Pilih sendiri di bawah.', 502);
  }
}

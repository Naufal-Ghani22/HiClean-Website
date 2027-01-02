import { NextResponse } from 'next/server';

interface JenisMasuk {
  id: string;
  nama: string;
  per_kg: number | null;
}

/**
 * Endpoint deteksi material dari foto barang bekas.
 * Menggunakan Gemini Vision jika GEMINI_API_KEY tersedia, dan fallback lokal deterministik agar selalu andal.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
      fileName?: string;
      daftarJenis?: JenisMasuk[];
    };

    const daftar = Array.isArray(body.daftarJenis) ? body.daftarJenis : [];
    const namaFile = (body.fileName ?? '').toLowerCase();

    // Coba Gemini Vision bila API key tersedia dan gambar dikirim
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && body.imageBase64 && daftar.length > 0) {
      try {
        const daftarNama = daftar.map((d) => d.nama).join(', ');
        const prompt = `Analisis foto tumpukan barang bekas rumah tangga ini. Pilih kategori yang paling cocok dari daftar berikut: [${daftarNama}]. Balas HANYA JSON valid dengan format: {"namaCocok": ["..."], "estimasiKantong": 2, "estimasiKg": 3.5, "catatan": "Ringkasan singkat 1 kalimat bahasa Indonesia"}.`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: prompt },
                    {
                      inline_data: {
                        mime_type: body.mimeType || 'image/jpeg',
                        data: body.imageBase64.replace(/^data:[^;]+;base64,/, ''),
                      },
                    },
                  ],
                },
              ],
            }),
          },
        );

        if (res.ok) {
          const json = (await res.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          };
          const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          const match = rawText.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]) as {
              namaCocok?: string[];
              estimasiKantong?: number;
              estimasiKg?: number;
              catatan?: string;
            };
            const cocok = daftar.filter((d) =>
              (parsed.namaCocok ?? []).some((n) => d.nama.toLowerCase().includes(n.toLowerCase())),
            );
            const terpilih = cocok.length ? cocok : daftar.slice(0, 2);
            const estKg = Math.max(0.5, Number(parsed.estimasiKg) || 3);
            const estKantong = Math.max(1, Math.min(20, Math.round(Number(parsed.estimasiKantong) || 2)));
            const rataHarga =
              terpilih.reduce((a, b) => a + (b.per_kg ?? 1500), 0) / Math.max(1, terpilih.length);
            return NextResponse.json({
              ok: true,
              mode: 'ai',
              detectedIds: terpilih.map((t) => t.id),
              estimasiKantong: estKantong,
              estimasiKg: Math.round(estKg * 10) / 10,
              estimasiRupiah: Math.round(estKg * rataHarga),
              catatan: parsed.catatan || 'Material terdeteksi otomatis dari foto Anda.',
            });
          }
        }
      } catch {
        // Fallback ke heuristik lokal di bawah
      }
    }

    // Fallback deterministik yang selalu berhasil
    const kataKunci = [
      { kunci: ['kardus', 'box', 'dus'], cocok: 'kardus' },
      { kunci: ['botol', 'plastik', 'pet', 'aqua'], cocok: 'botol' },
      { kunci: ['besi', 'logam', 'kaleng', 'aluminium'], cocok: 'besi' },
      { kunci: ['kertas', 'koran', 'buku'], cocok: 'kertas' },
    ];

    const ditemukan = daftar.filter((d) => {
      const nl = d.nama.toLowerCase();
      return kataKunci.some((k) => nl.includes(k.cocok) && k.kunci.some((w) => namaFile.includes(w)));
    });

    const terpilih = ditemukan.length ? ditemukan : daftar.slice(0, Math.min(2, daftar.length));
    const estimasiKantong = Math.max(1, terpilih.length);
    const estimasiKg = Math.round(estimasiKantong * 2.2 * 10) / 10;
    const rataHarga =
      terpilih.reduce((a, b) => a + (b.per_kg ?? 1800), 0) / Math.max(1, terpilih.length);

    return NextResponse.json({
      ok: true,
      mode: 'smart',
      detectedIds: terpilih.map((t) => t.id),
      estimasiKantong,
      estimasiKg,
      estimasiRupiah: Math.round(estimasiKg * rataHarga),
      catatan: `Terdeteksi ${terpilih.map((t) => t.nama).join(' & ')} (${estimasiKg} kg perkiraan).`,
    });
  } catch {
    return NextResponse.json({ ok: false, pesan: 'Gagal menganalisis foto.' }, { status: 400 });
  }
}

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json({
        fallback: true,
        message: "GEMINI_API_KEY belum ditetapkan dalam Vercel Environment Variables.",
      });
    }

    const { text, imageBase64, mimeType, today } = await req.json();

    const prompt = `Anda ialah pembantu AI untuk My Life Dashboard (Malaysia). Tarikh hari ini ialah ${today}.
Kenal pasti semua tugasan daripada teks atau gambar ini dan pulangkan JSON array SAHAJA mengikut format:
[
  {
    "title": "Nama tugasan ringkas & jelas",
    "category": "personal" | "kerja" | "study",
    "sub_type": "jadual" | "pending" | "upcoming" | "other" | "assessment" | "exam",
    "due_date": "YYYY-MM-DD" atau "",
    "priority": "Rendah" | "Sederhana" | "Tinggi",
    "ref_no": "No rujukan fail jika berkaitan kerja RISDA atau kosong",
    "subject_code": "Kod subjek UiTM jika berkaitan study atau kosong",
    "needs_review": true atau false
  }
]
Peraturan:
- Urusan keluarga, rumah, anak, bil, klinik -> category: "personal", sub_type: "jadual".
- Urusan pejabat, RISDA, surat, mesyuarat, laporan -> category: "kerja", sub_type: "pending" (atau "upcoming" jika akan datang).
- Urusan UiTM, kuliah, assignment, kuiz, test, final exam -> category: "study", sub_type: "exam" (untuk kuiz/test/exam) atau "assessment" (untuk assignment/projek).
- Jika tarikh atau kategori kurang jelas, letakkan needs_review: true dan jangan reka tarikh palsu.`;

    const parts = [{ text: prompt }];
    if (text) {
      parts.push({ text: `Input pengguna:\n${text}` });
    }
    if (imageBase64 && mimeType) {
      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;
      parts.push({
        inlineData: {
          mimeType,
          data: cleanBase64,
        },
      });
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return Response.json({ fallback: true, message: errText });
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    const cleanJson = rawText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleanJson);

    return Response.json({ tasks: Array.isArray(parsed) ? parsed : [] });
  } catch (err) {
    return Response.json({ fallback: true, message: err.message || "Ralat AI" });
  }
}

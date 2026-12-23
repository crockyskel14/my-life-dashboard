function extractTasksJson(raw) {
  const cleaned = (raw || "").replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start !== -1 && end !== -1 && end >= start) {
    return JSON.parse(cleaned.slice(start, end + 1));
  }
  return JSON.parse(cleaned);
}

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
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

    const cleanBase64 =
      imageBase64 && imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

    const parts = [{ text: prompt }];
    if (text) {
      parts.push({ text: `Input pengguna:\n${text}` });
    }
    if (cleanBase64 && mimeType) {
      parts.push({
        inlineData: {
          mimeType,
          data: cleanBase64,
        },
      });
    }

    let lastError = "";

    // 1. Cuba endpoint generateContent dengan header x-goog-api-key
    for (const model of ["gemini-4-hydrogen", "gemini-2.5-flash"]) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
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
          lastError = `${model}: ${errText}`;
          console.error(`Gemini generateContent error (${model}):`, res.status, errText);
          continue;
        }

        const data = await res.json();
        const candidateParts = data?.candidates?.[0]?.content?.parts || [];
        const answerPart =
          candidateParts.find((p) => !p.thought && typeof p.text === "string") ||
          candidateParts[candidateParts.length - 1];

        if (answerPart?.text) {
          const parsed = extractTasksJson(answerPart.text);
          if (Array.isArray(parsed)) {
            return Response.json({ tasks: parsed });
          }
        }
      } catch (e) {
        lastError = `${model} exception: ${e.message}`;
      }
    }

    // 2. Fallback ke endpoint interactions (mengikut format cURL quickstart AI Studio)
    try {
      const fullText = text ? `${prompt}\n\nInput pengguna:\n${text}` : prompt;
      const interactionInput =
        cleanBase64 && mimeType
          ? [
              { type: "text", text: fullText },
              { type: "image", mime_type: mimeType, data: cleanBase64 },
            ]
          : fullText;

      const intRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            model: "gemini-4-hydrogen",
            input: interactionInput,
          }),
        }
      );

      if (intRes.ok) {
        const intData = await intRes.json();
        const outputs = Array.isArray(intData?.outputs) ? intData.outputs : [];
        const textOutput =
          outputs.find((o) => o?.type === "text" && typeof o?.text === "string") ||
          outputs.find((o) => !o?.thought && typeof o?.text === "string");
        const rawIntText =
          textOutput?.text || intData?.output_text || intData?.text || "";

        if (rawIntText) {
          const parsedInt = extractTasksJson(rawIntText);
          if (Array.isArray(parsedInt)) {
            return Response.json({ tasks: parsedInt });
          }
        }
      } else {
        const errText = await intRes.text();
        lastError = `${lastError} | interactions: ${errText}`;
        console.error("Gemini interactions error:", intRes.status, errText);
      }
    } catch (e) {
      lastError = `${lastError} | interactions exception: ${e.message}`;
    }

    return Response.json({ fallback: true, message: lastError || "Gagal memproses respons AI." });
  } catch (err) {
    console.error("Route exception:", err);
    return Response.json({ fallback: true, message: err.message || "Ralat AI" });
  }
}

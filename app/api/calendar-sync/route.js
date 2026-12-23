function unfoldIcsLines(icsText) {
  return icsText.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "");
}

function parseIcsDate(rawValue = "") {
  const clean = rawValue.trim();
  // Format YYYYMMDD
  if (/^\d{8}$/.test(clean)) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)}`;
  }
  // Format YYYYMMDDTHHMMSS or YYYYMMDDTHHMMSSZ
  const m = clean.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/);
  if (m) {
    return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00`;
  }
  return clean;
}

function parseIcsEvents(icsText, sourceLabel) {
  const unfolded = unfoldIcsLines(icsText);
  const blocks = unfolded.split("BEGIN:VEVENT").slice(1);

  return blocks.map((block) => {
    const getField = (key) => {
      const regex = new RegExp(`^${key}(?:;[^:]*)?:(.*)$`, "mi");
      const match = block.match(regex);
      return match ? match[1].trim() : "";
    };

    const uid = getField("UID");
    const summary = getField("SUMMARY").replace(/\\,/g, ",").replace(/\\n/g, " ");
    const startRaw = getField("DTSTART");
    const endRaw = getField("DTEND");
    const location = getField("LOCATION").replace(/\\,/g, ",");

    return {
      id: uid || `${sourceLabel}-${startRaw}-${summary}`,
      title: summary || "(Tiada tajuk)",
      start: parseIcsDate(startRaw),
      end: parseIcsDate(endRaw),
      location,
      source: sourceLabel,
    };
  });
}

export async function GET() {
  try {
    const rawUrls = process.env.CALENDAR_ICS_URLS || "";
    const entries = rawUrls
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (entries.length === 0) {
      return Response.json({
        events: [],
        warning: "CALENDAR_ICS_URLS belum ditetapkan di Vercel.",
      });
    }

    const allEvents = [];
    const errors = [];

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      // Sokong format "Label|https://..." atau terus "https://..."
      const [labelPart, urlPart] = entry.includes("|")
        ? entry.split("|").map((s) => s.trim())
        : [`Calendar ${i + 1}`, entry];

      try {
        const res = await fetch(urlPart, { cache: "no-store" });
        if (!res.ok) {
          errors.push(`${labelPart}: HTTP ${res.status}`);
          continue;
        }
        const text = await res.text();
        allEvents.push(...parseIcsEvents(text, labelPart));
      } catch (err) {
        errors.push(`${labelPart}: ${err.message}`);
      }
    }

    allEvents.sort((a, b) => String(a.start).localeCompare(String(b.start)));

    return Response.json({ events: allEvents, errors });
  } catch (err) {
    return Response.json(
      { events: [], error: err.message || "Gagal menyegerakkan kalendar." },
      { status: 500 }
    );
  }
}

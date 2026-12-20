export type ItineraryDay = { day_number: number; title: string; details: string[] };

/** Turns "Day 1: Title" blocks with "- point" lines into itinerary days. */
export function parseItineraryText(text: string): ItineraryDay[] {
  const days: ItineraryDay[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const head = /^day\s*(\d+)\s*[:.\-–]?\s*(.*)$/i.exec(line);
    if (head) {
      days.push({ day_number: Number(head[1]), title: (head[2] ?? "").trim(), details: [] });
      continue;
    }
    const last = days[days.length - 1];
    const point = line.replace(/^[-*•]\s*/, "");
    if (last) last.details.push(point);
    else days.push({ day_number: 1, title: "", details: [point] });
  }
  return days;
}

export function formatItineraryText(days: ItineraryDay[]): string {
  return [...days]
    .sort((a, b) => a.day_number - b.day_number)
    .map((d) => [`Day ${d.day_number}: ${d.title}`, ...d.details.map((x) => `- ${x}`)].join("\n"))
    .join("\n\n");
}

export function linesToList(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);
}

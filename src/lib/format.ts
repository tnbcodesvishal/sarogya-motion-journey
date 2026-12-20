export function formatPrice(amount: number | null | undefined): string {
  if (amount == null) return "Price on request";
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatDuration(nights: number, days: number): string {
  if (!nights && !days) return "";
  return `${nights} Nights / ${days} Days`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

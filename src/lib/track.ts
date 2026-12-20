export type TrackEvent =
  | "whatsapp_click"
  | "enquiry_submit"
  | "phone_click"
  | "package_view"
  | "itinerary_download"
  | "payment_conversion";

/** Pushes a conversion event to the data layer; analytics tags read it once they are configured. */
export function track(event: TrackEvent, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event, ...params });
}

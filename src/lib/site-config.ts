import logoAsset from "@/assets/sarogya-logo.png.asset.json";

export const SITE_NAME = "Sarogya Travels";
export const SITE_URL = "https://sarogyatravels.in";
export const TAGLINE = "Your Journey. Your People. Your Memories.";
export const LOGO_URL = logoAsset.url;

export const CATEGORY_LABELS: Record<string, string> = {
  group: "Group trip",
  private: "Private trip",
  pilgrimage: "Pilgrimage",
};

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "follow_up", label: "Follow-up" },
  { value: "interested", label: "Interested" },
  { value: "confirmed", label: "Booking Confirmed" },
  { value: "lost", label: "Lost" },
] as const;

export function pageMeta(title: string, description: string, path: string) {
  const full = `${title} | ${SITE_NAME}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}${path}` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}${path}` }],
  };
}

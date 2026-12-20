import { publicClient } from "./public-client.server";

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error || res.data == null) {
    console.error("[content]", res.error?.message);
    throw new Error("Content could not be loaded");
  }
  return res.data;
}

// The settings record is admin-only in the database; visitors get just these display fields, read on the server.
const PUBLIC_SETTINGS =
  "whatsapp_number, phone, email, address, support_hours, instagram_url, facebook_url, youtube_url, site_url, hero_headline, hero_subheading, hero_image_url, hero_video_url, promo_banner, privacy_policy, terms_conditions, refund_policy" as const;

export async function loadSiteContent() {
  const db = publicClient();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const today = new Date().toISOString().slice(0, 10);
  const [settings, destinations, packages, departures, testimonials, gallery, faqs] = await Promise.all([
    supabaseAdmin.from("site_settings").select(PUBLIC_SETTINGS).eq("id", 1).single(),
    db.from("destinations").select("*").eq("is_published", true).order("sort_order"),
    db.from("packages").select("*").eq("is_published", true).order("sort_order"),
    db
      .from("departures")
      .select("*")
      .neq("status", "closed")
      .gte("departure_date", today)
      .order("departure_date")
      .limit(200),
    db.from("testimonials").select("*").eq("is_approved", true).order("created_at", { ascending: false }).limit(100),
    db.from("gallery_items").select("*").eq("is_published", true).order("sort_order").limit(200),
    db.from("faqs").select("*").is("package_id", null).order("sort_order"),
  ]);
  return {
    settings: must(settings),
    destinations: must(destinations),
    packages: must(packages),
    departures: must(departures),
    testimonials: must(testimonials),
    gallery: must(gallery),
    faqs: must(faqs),
  };
}

export async function loadPackageDetail(slug: string) {
  const db = publicClient();
  const pkg = await db.from("packages").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  if (pkg.error) throw new Error("Content could not be loaded");
  if (!pkg.data) return null;
  const [days, faqs] = await Promise.all([
    db.from("package_itinerary_days").select("*").eq("package_id", pkg.data.id).order("day_number"),
    db.from("faqs").select("*").eq("package_id", pkg.data.id).order("sort_order"),
  ]);
  return { pkg: pkg.data, days: must(days), faqs: must(faqs) };
}

export async function loadSitemapEntries() {
  const db = publicClient();
  const [packages, destinations] = await Promise.all([
    db.from("packages").select("slug").eq("is_published", true),
    db.from("destinations").select("slug").eq("is_published", true),
  ]);
  return { packages: must(packages), destinations: must(destinations) };
}

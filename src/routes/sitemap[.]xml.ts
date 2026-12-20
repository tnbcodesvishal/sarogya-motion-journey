import { createFileRoute } from "@tanstack/react-router";
import { loadSitemapEntries } from "@/lib/content.server";
import { SITE_URL } from "@/lib/site-config";

const STATIC = ["", "/about", "/trips", "/group-trips", "/private-trips", "/destinations", "/gallery", "/reviews", "/contact", "/faqs", "/privacy-policy", "/terms", "/cancellation-refund-policy"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { packages, destinations } = await loadSitemapEntries();
        const urls = [...STATIC, ...destinations.map((d) => `/destinations/${d.slug}`), ...packages.map((p) => `/trips/${p.slug}`)];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`)
          .join("\n")}\n</urlset>`;
        return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      },
    },
  },
});

import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHero } from "@/components/site/blocks";
import { TripsListing, type TripFilters } from "@/components/site/TripsListing";
import { siteQuery } from "@/lib/queries";
import { CATEGORY_LABELS, pageMeta } from "@/lib/site-config";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/trips/")({
  validateSearch: (s: Record<string, unknown>): TripFilters => {
    const out: TripFilters = {};
    const destination = s["destination"];
    const category = s["category"];
    const date = s["date"];
    const budget = Number(s["budget"]);
    const travellers = Number(s["travellers"]);
    if (typeof destination === "string" && destination) out.destination = destination;
    if (typeof category === "string" && category) out.category = category;
    if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) out.date = date;
    if (Number.isFinite(budget) && budget > 0) out.budget = budget;
    if (Number.isFinite(travellers) && travellers > 0) out.travellers = Math.floor(travellers);
    return out;
  },
  head: () => pageMeta("All Trips", "Browse every Sarogya Travels package: group trips, private tours and pilgrimages across Himachal, Uttarakhand and Kashmir.", "/trips"),
  component: TripsPage,
});

function TripsPage() {
  const filters = Route.useSearch();
  const { data } = useSuspenseQuery(siteQuery);
  const dest = data.destinations.find((d) => d.slug === filters.destination);
  const chips = [
    dest ? dest.name : null,
    filters.category ? (CATEGORY_LABELS[filters.category] ?? filters.category) : null,
    filters.budget ? `Up to ₹${filters.budget.toLocaleString("en-IN")}` : null,
    filters.date ? formatDate(filters.date) : null,
    filters.travellers ? `${filters.travellers} travellers` : null,
  ].filter((c): c is string => Boolean(c));

  return (
    <SiteShell>
      <PageHero eyebrow="Sarogya Travels" title="All trips" intro="Group departures, private tours and pilgrimages. Pick one, or ask us to plan your own." crumbs={[{ label: "Home", to: "/" }, { label: "All Trips" }]} />
      <section className="container-site py-14">
        {chips.length ? (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Showing:</span>
            {chips.map((c) => (
              <span key={c} className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-primary">{c}</span>
            ))}
            <Link to="/trips" className="inline-flex items-center gap-1 text-sm font-medium text-coral hover:underline"><X className="size-3.5" /> Clear</Link>
          </div>
        ) : null}
        <TripsListing filters={filters} />
      </section>
    </SiteShell>
  );
}

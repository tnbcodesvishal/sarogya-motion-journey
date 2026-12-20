import { useSuspenseQuery } from "@tanstack/react-query";
import { siteQuery } from "@/lib/queries";
import { EnquiryButton } from "./EnquiryForm";
import { PackageCard } from "./blocks";

export type TripFilters = { destination?: string; category?: string; budget?: number; date?: string; travellers?: number };

export function TripsListing({ filters }: { filters: TripFilters }) {
  const { data } = useSuspenseQuery(siteQuery);
  const dest = filters.destination ? data.destinations.find((d) => d.slug === filters.destination) : undefined;
  const name = dest?.name.toLowerCase();
  const list = data.packages.filter((p) => {
    if (filters.category && p.category !== filters.category) return false;
    if (dest && p.destination_id !== dest.id && !(name && p.title.toLowerCase().includes(name))) return false;
    if (filters.budget != null && p.starting_price != null && p.starting_price > filters.budget) return false;
    return true;
  });
  const prefill = {
    ...(filters.date ? { travelDate: filters.date } : {}),
    ...(filters.travellers ? { adults: filters.travellers } : {}),
  };

  if (!list.length) {
    return (
      <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
        <p className="font-display text-2xl font-bold text-primary">No ready-made trip here yet</p>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          Tell us where you want to go and when, and our team will plan it for you.
        </p>
        <EnquiryButton size="lg" className="mt-6 bg-coral text-coral-foreground hover:bg-coral/90" prefill={{ source: "trips listing", ...prefill }}>
          Plan a customised trip
        </EnquiryButton>
      </div>
    );
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((p) => (
        <PackageCard key={p.id} pkg={p} prefill={prefill} />
      ))}
    </div>
  );
}

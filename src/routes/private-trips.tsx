import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHero } from "@/components/site/blocks";
import { TripsListing } from "@/components/site/TripsListing";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/private-trips")({
  head: () => pageMeta("Private Trips", "Couple, family, friends and corporate trips planned around your dates, pace and budget.", "/private-trips"),
  component: Page,
});

function Page() {
  return (
    <SiteShell>
      <PageHero eyebrow="Sarogya Travels" title="Private and customised tours" intro="Couple, family, friends and corporate trips planned around your dates, pace and budget." crumbs={[{ label: "Home", to: "/" }, { label: "All Trips", to: "/trips" }, { label: "Private Trips" }]} />
      <section className="container-site py-14">
        <TripsListing filters={{ category: "private" }} />
      </section>
    </SiteShell>
  );
}

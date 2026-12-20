import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHero } from "@/components/site/blocks";
import { TripsListing } from "@/components/site/TripsListing";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/group-trips")({
  head: () => pageMeta("Group Trips", "Join a batch of like-minded travellers with a trip captain coordinating the group.", "/group-trips"),
  component: Page,
});

function Page() {
  return (
    <SiteShell>
      <PageHero eyebrow="Sarogya Travels" title="Group trips and stranger trips" intro="Join a batch of like-minded travellers with a trip captain coordinating the group." crumbs={[{ label: "Home", to: "/" }, { label: "All Trips", to: "/trips" }, { label: "Group Trips" }]} />
      <section className="container-site py-14">
        <TripsListing filters={{ category: "group" }} />
      </section>
    </SiteShell>
  );
}

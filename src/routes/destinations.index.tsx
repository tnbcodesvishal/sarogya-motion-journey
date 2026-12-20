import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { DestinationCard, PageHero } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/destinations/")({
  head: () => pageMeta("Destinations", "Manali, Kasol, Jibhi, Tirthan Valley, Spiti, Kashmir, Rishikesh, Kedarnath, Badrinath and Char Dham with Sarogya Travels.", "/destinations"),
  component: DestinationsPage,
});

function DestinationsPage() {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <SiteShell>
      <PageHero eyebrow="Explore" title="Destinations" intro="From Himachal's river valleys to the sacred shrines of Uttarakhand." crumbs={[{ label: "Home", to: "/" }, { label: "Destinations" }]} />
      <section className="container-site grid grid-cols-2 gap-4 py-14 md:grid-cols-3 lg:grid-cols-4">
        {data.destinations.map((d) => (
          <DestinationCard key={d.id} dest={d} />
        ))}
      </section>
    </SiteShell>
  );
}

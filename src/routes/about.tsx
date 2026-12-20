import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteShell";
import { EnquiryButton } from "@/components/site/EnquiryForm";
import { PageHero, SectionHeading } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta, TAGLINE } from "@/lib/site-config";

export const Route = createFileRoute("/about")({
  head: () => pageMeta("About Us", "Sarogya Travels is a full-service travel company with 7+ years in the industry: group trips, private tours, adventure travel, corporate travel and pilgrimages.", "/about"),
  component: AboutPage,
});

const SERVICES = [
  "Domestic travel packages",
  "Group trips and stranger trips",
  "Private and customised tours",
  "Adventure and mountain experiences",
  "Couple and family holidays",
  "Corporate and group travel",
  "Spiritual and pilgrimage tours",
  "Char Dham Yatra",
];

const AUDIENCE = ["Students and young professionals", "Couples", "Families", "Corporate groups", "Spiritual travellers"];

function AboutPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const image = data.gallery.find((g) => g.image_url)?.image_url;
  return (
    <SiteShell>
      <PageHero eyebrow="About us" title="Travel that feels like your own story" intro={TAGLINE} crumbs={[{ label: "Home", to: "/" }, { label: "About Us" }]} />
      <section className="container-site grid gap-12 py-16 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHeading eyebrow="Who we are" title="A full-service travel company, 7+ years on the road" />
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>Sarogya Travels has spent more than seven years in the travel industry planning journeys across India — from spontaneous mountain escapes to once-in-a-lifetime spiritual yatras.</p>
            <p>We run group departures for travellers who want company on the road, and we plan private trips for couples, families and corporate teams who want a journey built around them.</p>
            <p>What stays the same on every trip is how we work: careful planning, professional coordination, clear package information and a team you can reach.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <EnquiryButton size="lg" className="bg-coral text-coral-foreground hover:bg-coral/90" prefill={{ source: "about" }}>Plan Your Journey</EnquiryButton>
            <Button asChild size="lg" variant="outline"><Link to="/trips">Explore Trips</Link></Button>
          </div>
        </div>
        {image ? <img src={image} alt="Travellers in the Himalaya" loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-card" /> : null}
      </section>
      <section className="bg-navy-deep py-16 text-primary-foreground">
        <div className="container-site grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading light eyebrow="What we do" title="Everything we organise" />
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {SERVICES.map((x) => (
                <li key={x} className="rounded-xl border border-white/10 px-4 py-3 font-medium">{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading light eyebrow="Who travels with us" title="Made for every kind of traveller" />
            <ul className="mt-6 space-y-3">
              {AUDIENCE.map((x) => (
                <li key={x} className="flex items-center gap-3 text-lg"><span className="size-2 rounded-full bg-coral" />{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

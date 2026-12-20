import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { DestinationCard, PackageCard, PageHero, SectionHeading, packagesForDestination } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta, SITE_NAME } from "@/lib/site-config";

export const Route = createFileRoute("/destinations/$slug")({
  loader: async ({ context, params }) => {
    const site = await context.queryClient.ensureQueryData(siteQuery);
    const dest = site.destinations.find((d) => d.slug === params.slug);
    if (!dest) throw notFound();
    return { dest };
  },
  head: ({ loaderData, params }) => {
    const d = loaderData?.dest;
    if (!d) return { meta: [{ title: `Destination | ${SITE_NAME}` }, { name: "robots", content: "noindex" }] };
    return pageMeta(d.meta_title || `${d.name} Tours & Packages`, d.meta_description || `${d.name}, ${d.region}: ${d.tagline}. Plan your ${d.name} trip with Sarogya Travels.`, `/destinations/${params.slug}`);
  },
  notFoundComponent: () => (
    <SiteShell>
      <div className="container-site py-24 text-center">
        <h1 className="text-3xl font-extrabold text-primary">Destination not found</h1>
        <Link to="/destinations" className="mt-4 inline-block font-medium text-coral hover:underline">See all destinations</Link>
      </div>
    </SiteShell>
  ),
  errorComponent: () => <div className="p-10 text-center text-muted-foreground">This page could not be loaded. Please refresh.</div>,
  component: DestinationPage,
});

function DestinationPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(siteQuery);
  const dest = data.destinations.find((d) => d.slug === slug);
  if (!dest) return null;
  const packages = packagesForDestination(data.packages, dest);
  const others = data.destinations.filter((d) => d.id !== dest.id).slice(0, 4);

  return (
    <SiteShell>
      <PageHero eyebrow={dest.region} title={`${dest.name} tours`} intro={dest.tagline} image={dest.image_url} imageAlt={dest.image_alt || dest.name} crumbs={[{ label: "Home", to: "/" }, { label: "Destinations", to: "/destinations" }, { label: dest.name }]} />
      <section className="container-site grid gap-12 py-14 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <SectionHeading eyebrow="About" title={`Why visit ${dest.name}`} />
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{dest.description}</p>
          <div className="mt-12">
            <SectionHeading eyebrow="Packages" title={packages.length ? `Trips that include ${dest.name}` : `Plan a ${dest.name} trip`} />
            {packages.length ? (
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {packages.map((p) => (
                  <PackageCard key={p.id} pkg={p} />
                ))}
              </div>
            ) : (
              <p className="mt-4 text-muted-foreground">
                We plan {dest.name} trips on request. Share your dates and group size and our team will send an itinerary and price.
              </p>
            )}
          </div>
        </div>
        <aside className="h-fit rounded-3xl border bg-card p-6 shadow-card lg:sticky lg:top-24">
          <p className="font-display text-2xl font-bold text-primary">Enquire about {dest.name}</p>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">Group, private or customised — tell us what you have in mind.</p>
          <EnquiryForm compact prefill={{ source: `destination: ${dest.name}`, ...(packages[0] ? { packageId: packages[0].id } : {}) }} />
        </aside>
      </section>
      <section className="bg-secondary py-14">
        <div className="container-site">
          <SectionHeading eyebrow="Keep exploring" title="More destinations" />
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {others.map((d) => (
              <DestinationCard key={d.id} dest={d} />
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

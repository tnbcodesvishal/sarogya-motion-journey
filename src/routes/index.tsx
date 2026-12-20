import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Compass, HeartHandshake, MessageCircle, Route as RouteIcon, Search, ShieldCheck, Sparkles, Users, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SiteShell } from "@/components/site/SiteShell";
import { Motion3D } from "@/components/site/Motion3D";
import { EnquiryButton } from "@/components/site/EnquiryForm";
import { DepartureRow, DestinationCard, FaqList, PackageCard, SectionHeading } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { SITE_NAME, SITE_URL, TAGLINE } from "@/lib/site-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { track } from "@/lib/track";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sarogya Travels — Group Trips, Private Tours & Pilgrimages in India" },
      { name: "description", content: "Group trips, private tours, Himalayan adventures and pilgrimages including Kedarnath and Char Dham, planned by Sarogya Travels. Your Journey. Your People. Your Memories." },
      { property: "og:title", content: "Sarogya Travels — The world is waiting. Let’s go." },
      { property: "og:description", content: "From mountain escapes to spiritual journeys, discover experiences worth remembering with Sarogya Travels." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: SITE_URL }],
  }),
  component: Home,
});

const WHY = [
  { Icon: Award, title: "7+ years of experience", text: "Seven years and counting in the travel industry." },
  { Icon: RouteIcon, title: "Carefully planned trips", text: "Routes, stays and sightseeing thought through before you leave." },
  { Icon: Users, title: "A group travel community", text: "Travel with people who love the road as much as you do." },
  { Icon: Compass, title: "Professional coordination", text: "A trip captain and team coordinating each group." },
  { Icon: Sparkles, title: "Customised travel", text: "Private, family, couple and corporate trips built around you." },
  { Icon: ShieldCheck, title: "Transparent packages", text: "Clear information on what each package includes." },
  { Icon: HeartHandshake, title: "Customer-focused support", text: "A team you can reach before, during and after your trip." },
];

const ANY = "any";

function SearchPanel() {
  const { data } = useSuspenseQuery(siteQuery);
  const navigate = useNavigate();
  const [destination, setDestination] = useState(ANY);
  const [category, setCategory] = useState(ANY);
  const [budget, setBudget] = useState(ANY);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const date = String(f.get("date") ?? "");
    const travellers = Number(f.get("travellers") ?? 0);
    void navigate({
      to: "/trips",
      search: {
        ...(destination !== ANY ? { destination } : {}),
        ...(category !== ANY ? { category } : {}),
        ...(budget !== ANY ? { budget: Number(budget) } : {}),
        ...(date ? { date } : {}),
        ...(travellers > 0 ? { travellers } : {}),
      },
    });
  }

  return (
    <form action="/trips" onSubmit={onSubmit} className="grid gap-4 rounded-3xl border bg-card p-5 shadow-card sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_0.8fr_1fr_1fr_auto] lg:items-end lg:p-6">
      <div>
        <Label htmlFor="s-dest">Destination</Label>
        <Select value={destination} onValueChange={setDestination}>
          <SelectTrigger id="s-dest" className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Anywhere</SelectItem>
            {data.destinations.map((d) => (
              <SelectItem key={d.id} value={d.slug}>{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="s-date">Travel date</Label>
        <Input id="s-date" name="date" type="date" className="mt-1.5" />
      </div>
      <div>
        <Label htmlFor="s-trav">Travellers</Label>
        <Input id="s-trav" name="travellers" type="number" min={1} defaultValue={2} className="mt-1.5" />
      </div>
      <div>
        <Label htmlFor="s-cat">Trip category</Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger id="s-cat" className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>All trips</SelectItem>
            <SelectItem value="group">Group trips</SelectItem>
            <SelectItem value="private">Private trips</SelectItem>
            <SelectItem value="pilgrimage">Pilgrimages</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="s-budget">Budget per person</Label>
        <Select value={budget} onValueChange={setBudget}>
          <SelectTrigger id="s-budget" className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any budget</SelectItem>
            <SelectItem value="5000">Up to ₹5,000</SelectItem>
            <SelectItem value="10000">Up to ₹10,000</SelectItem>
            <SelectItem value="20000">Up to ₹20,000</SelectItem>
            <SelectItem value="40000">Up to ₹40,000</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" size="lg" className="bg-coral text-coral-foreground hover:bg-coral/90">
        <Search /> Search
      </Button>
    </form>
  );
}

function Home() {
  const { data } = useSuspenseQuery(siteQuery);
  const s = data.settings;
  const featured = data.packages.filter((p) => p.is_featured);
  const bestSellers = (featured.length ? featured : data.packages).slice(0, 6);
  const upcoming = data.departures
    .map((dep) => ({ dep, pkg: data.packages.find((p) => p.id === dep.package_id) }))
    .filter((x) => x.pkg?.category === "group")
    .slice(0, 5);
  const reviews = data.testimonials.filter((t) => t.is_featured).slice(0, 3);
  const destinations = data.destinations.filter((d) => d.is_featured);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: SITE_NAME,
    url: SITE_URL,
    slogan: TAGLINE,
    ...(s.phone ? { telephone: s.phone } : {}),
    ...(s.instagram_url ? { sameAs: [s.instagram_url] } : {}),
  };

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative isolate overflow-hidden bg-navy-deep text-primary-foreground">
        {s.hero_video_url ? (
          <video src={s.hero_video_url} poster={s.hero_image_url} autoPlay muted loop playsInline className="absolute inset-0 -z-20 size-full object-cover" />
        ) : (
          <img src={s.hero_image_url} alt="Trekkers on a Himalayan ridge at sunset" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
        )}
        <div className="bg-hero-overlay absolute inset-0 -z-10" />
        <Motion3D kind="snow" className="-z-10" />
        <div className="container-site flex min-h-[86vh] flex-col justify-end pb-32 pt-28 sm:pb-40">
          <p className="eyebrow">{TAGLINE}</p>
          <h1 className="mt-4 max-w-4xl text-5xl font-extrabold uppercase leading-[0.95] sm:text-7xl lg:text-8xl">{s.hero_headline}</h1>
          <p className="mt-6 max-w-xl text-lg text-primary-foreground/85">{s.hero_subheading}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 bg-coral px-7 text-base text-coral-foreground hover:bg-coral/90">
              <Link to="/trips">Explore Trips <ArrowRight /></Link>
            </Button>
            <EnquiryButton size="lg" variant="outline" className="h-12 border-white/40 bg-white/10 px-7 text-base text-primary-foreground backdrop-blur hover:bg-white/20 hover:text-primary-foreground" prefill={{ source: "home hero" }}>
              Plan Your Journey
            </EnquiryButton>
            {s.whatsapp_number ? (
              <Button asChild size="lg" className="h-12 bg-whatsapp px-7 text-base text-primary hover:bg-whatsapp/90">
                <a href={whatsappUrl(s.whatsapp_number, "Hello Sarogya Travels! I would like to know more about your trips.")} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { place: "hero" })}>
                  <MessageCircle /> Enquire on WhatsApp
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="container-site relative z-10 -mt-20" aria-label="Search your next adventure">
        <SearchPanel />
      </section>

      <section className="container-site py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Where to next" title="Popular destinations" intro="Mountain towns, river valleys and sacred shrines across the Himalaya." />
          <Button asChild variant="outline"><Link to="/destinations">All destinations <ArrowRight /></Link></Button>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {destinations.map((d, i) => (
            <DestinationCard key={d.id} dest={d} className={i === 0 ? "col-span-2 aspect-[3/2] md:aspect-auto md:row-span-2" : "aspect-[3/4]"} />
          ))}
        </div>
      </section>

      <section className="bg-secondary py-20">
        <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Travel together" title="Upcoming group trips" intro="Confirmed departures with seats open right now." />
            <Button asChild variant="outline" className="mt-6"><Link to="/group-trips">See all group trips <ArrowRight /></Link></Button>
          </div>
          <div className="space-y-3">
            {upcoming.length ? (
              upcoming.map(({ dep, pkg }) => (pkg ? <DepartureRow key={dep.id} dep={dep} pkg={pkg} /> : null))
            ) : (
              <div className="rounded-2xl border border-dashed border-primary/25 bg-card p-8">
                <p className="font-display text-xl font-bold text-primary">Next departure dates are being finalised</p>
                <p className="mt-2 text-muted-foreground">We only list departures once seats are confirmed. Ask us for the next batch and we will share dates and availability.</p>
                <EnquiryButton className="mt-5 bg-coral text-coral-foreground hover:bg-coral/90" prefill={{ source: "upcoming departures" }}>
                  Ask for upcoming dates
                </EnquiryButton>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-site py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Traveller favourites" title="Best-selling packages" />
          <Button asChild variant="outline"><Link to="/trips">All trips <ArrowRight /></Link></Button>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bestSellers.map((p) => (
            <PackageCard key={p.id} pkg={p} />
          ))}
        </div>
      </section>

      <section className="bg-navy-deep py-20 text-primary-foreground">
        <div className="container-site">
          <SectionHeading light eyebrow="Why Sarogya" title="Why choose Sarogya?" intro="A full-service travel company for groups, families, couples, corporate teams and pilgrims." />
          <div className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ Icon, title, text }) => (
              <div key={title} className="bg-navy-deep p-6">
                <Icon className="size-7 text-coral" />
                <p className="mt-4 font-display text-lg font-bold">{title}</p>
                <p className="mt-1.5 text-sm text-primary-foreground/70">{text}</p>
              </div>
            ))}
            <div className="flex flex-col justify-center bg-coral p-6 text-coral-foreground">
              <p className="font-display text-2xl font-extrabold leading-tight">{TAGLINE}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-site py-20">
        <SectionHeading eyebrow="Real travellers" title="Real traveller experiences" />
        {reviews.length ? (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {reviews.map((t) => (
              <figure key={t.id} className="rounded-2xl border bg-card p-6 shadow-card">
                <blockquote className="text-base text-foreground">“{t.content}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-primary">
                  {t.name}
                  {t.trip ? <span className="font-normal text-muted-foreground"> · {t.trip}</span> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed bg-card p-8">
            <p className="max-w-xl text-muted-foreground">Traveller stories are being collected and will appear here with each traveller’s permission. Until then, see moments from our trips on Instagram.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {s.instagram_url ? (
                <Button asChild><a href={s.instagram_url} target="_blank" rel="noopener noreferrer">See us on Instagram</a></Button>
              ) : null}
              <Button asChild variant="outline"><Link to="/reviews">Customer reviews</Link></Button>
            </div>
          </div>
        )}
      </section>

      <section className="bg-secondary py-20">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Moments" title="Travel gallery" />
            <Button asChild variant="outline"><Link to="/gallery">Open gallery <ArrowRight /></Link></Button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
            {data.gallery.filter((g) => g.image_url).slice(0, 8).map((g, i) => (
              <Link key={g.id} to="/gallery" className={`group overflow-hidden rounded-2xl bg-muted ${i === 0 || i === 5 ? "md:col-span-2" : ""}`}>
                <img src={g.image_url} alt={g.alt || g.caption} loading="lazy" className="aspect-[4/3] size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-site grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionHeading eyebrow="Good to know" title="Frequently asked questions" />
          <Button asChild variant="outline" className="mt-6"><Link to="/faqs">All FAQs <ArrowRight /></Link></Button>
        </div>
        <FaqList faqs={data.faqs.slice(0, 5)} />
      </section>

      <section className="relative isolate overflow-hidden bg-navy-deep py-28 text-center text-primary-foreground">
        <Motion3D kind="terrain" className="-z-10" />
        <div className="container-site">
          <p className="eyebrow">{SITE_NAME}</p>
          <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold uppercase leading-none sm:text-6xl">Your next great story starts here.</h2>
          <EnquiryButton size="lg" className="mt-9 h-12 bg-coral px-8 text-base text-coral-foreground hover:bg-coral/90" prefill={{ source: "home final cta" }}>
            Plan Your Trip with Sarogya
          </EnquiryButton>
        </div>
      </section>
    </SiteShell>
  );
}

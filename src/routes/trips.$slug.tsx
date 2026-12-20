import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bus, CalendarDays, Check, Clock, Download, Hotel, Info, MapPin, MessageCircle, Mountain, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteShell";
import { EnquiryButton } from "@/components/site/EnquiryForm";
import { Breadcrumbs, FaqList, PackageCard, SectionHeading } from "@/components/site/blocks";
import { packageQuery, siteQuery } from "@/lib/queries";
import { CATEGORY_LABELS, pageMeta, SITE_NAME, SITE_URL } from "@/lib/site-config";
import { formatDate, formatDuration, formatPrice } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";
import { track } from "@/lib/track";
import { deliverFile, downloadBlob } from "@/lib/download";

export const Route = createFileRoute("/trips/$slug")({
  loader: async ({ context, params }) => {
    const detail = await context.queryClient.ensureQueryData(packageQuery(params.slug));
    if (!detail) throw notFound();
    return { title: detail.pkg.title, summary: detail.pkg.summary, metaTitle: detail.pkg.meta_title, metaDescription: detail.pkg.meta_description };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: `Trip | ${SITE_NAME}` }, { name: "robots", content: "noindex" }] };
    return pageMeta(loaderData.metaTitle || loaderData.title, loaderData.metaDescription || loaderData.summary || `${loaderData.title} with Sarogya Travels.`, `/trips/${params.slug}`);
  },
  notFoundComponent: () => (
    <SiteShell>
      <div className="container-site py-24 text-center">
        <h1 className="text-3xl font-extrabold text-primary">Trip not found</h1>
        <Link to="/trips" className="mt-4 inline-block font-medium text-coral hover:underline">See all trips</Link>
      </div>
    </SiteShell>
  ),
  errorComponent: () => <div className="p-10 text-center text-muted-foreground">This page could not be loaded. Please refresh.</div>,
  component: TripPage,
});

const STEPS = [
  { title: "Send an enquiry", text: "Share your dates and group size from this page." },
  { title: "Get the details", text: "Our team sends the complete itinerary, availability and price on WhatsApp." },
  { title: "Confirm your seats", text: "Booking and payment terms are shared in writing before you pay." },
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t py-10 first:border-t-0 first:pt-0">
      <h2 className="text-2xl font-extrabold text-primary">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function TripPage() {
  const { slug } = Route.useParams();
  const { data: detail } = useSuspenseQuery(packageQuery(slug));
  const { data: site } = useSuspenseQuery(siteQuery);
  const [pdf, setPdf] = useState<{ state: "idle" | "working" | "ready" | "error"; blob?: Blob }>({ state: "idle" });
  const title = detail?.pkg.title;

  useEffect(() => {
    if (title) track("package_view", { package: title });
  }, [title]);

  if (!detail) return null;
  const { pkg, days } = detail;
  const s = site.settings;
  const dest = site.destinations.find((d) => d.id === pkg.destination_id);
  const departures = site.departures.filter((d) => d.package_id === pkg.id);
  const related = site.packages.filter((p) => p.id !== pkg.id && (p.category === pkg.category || p.destination_id === pkg.destination_id)).slice(0, 3);
  const faqs = detail.faqs.length ? detail.faqs : site.faqs;
  const reviews = site.testimonials.filter((t) => t.trip && pkg.title.toLowerCase().includes(t.trip.toLowerCase())).slice(0, 3);
  const fileName = `${pkg.slug}-itinerary.pdf`;
  const waText = `Hello Sarogya Travels! I am interested in your ${pkg.title}. Please share the itinerary, availability and booking details.`;

  async function preparePdf() {
    setPdf({ state: "working" });
    try {
      const { buildItineraryPdf } = await import("@/lib/itinerary-pdf");
      const blob = await buildItineraryPdf({
        title: pkg.title,
        subtitle: formatDuration(pkg.duration_nights, pkg.duration_days),
        coverImageUrl: pkg.cover_image_url,
        overview: pkg.overview,
        facts: [
          ["Destination", dest?.name ?? ""],
          ["Duration", formatDuration(pkg.duration_nights, pkg.duration_days)],
          ["Starting price", pkg.starting_price == null ? "On request" : `${formatPrice(pkg.starting_price)} per person`],
          ["Departure", [pkg.departure_city, pkg.pickup_point].filter(Boolean).join(" - ")],
          ["Transportation", pkg.transportation],
          ["Accommodation", pkg.accommodation],
        ],
        days,
        inclusions: pkg.inclusions,
        exclusions: pkg.exclusions,
        notes: pkg.important_info,
        contact: { phone: s.phone, whatsapp: s.whatsapp_number, email: s.email, instagram: s.instagram_url, facebook: s.facebook_url, website: s.site_url, upi: "" },
      });
      setPdf({ state: "ready", blob });
      downloadBlob(blob, fileName);
      track("itinerary_download", { package: pkg.title });
    } catch (e) {
      console.error(e);
      setPdf({ state: "error" });
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: pkg.title,
    description: pkg.summary,
    url: `${SITE_URL}/trips/${pkg.slug}`,
    provider: { "@type": "TravelAgency", name: SITE_NAME, url: SITE_URL },
    ...(days.length ? { itinerary: { "@type": "ItemList", itemListElement: days.map((d) => ({ "@type": "ListItem", position: d.day_number, name: d.title })) } } : {}),
    ...(pkg.starting_price != null ? { offers: { "@type": "Offer", price: pkg.starting_price, priceCurrency: "INR" } } : {}),
  };

  const actions = (
    <>
      {s.whatsapp_number ? (
        <Button asChild className="bg-whatsapp text-primary hover:bg-whatsapp/90">
          <a href={whatsappUrl(s.whatsapp_number, waText)} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { place: "package", package: pkg.title })}>
            <MessageCircle /> <span className="sm:hidden">WhatsApp</span><span className="hidden sm:inline">Enquire on WhatsApp</span>
          </a>
        </Button>
      ) : null}
      {s.phone ? (
        <Button asChild variant="outline">
          <a href={`tel:${s.phone.replace(/\s/g, "")}`} onClick={() => track("phone_click", { place: "package", package: pkg.title })}>
            <Phone /> Call Now
          </a>
        </Button>
      ) : null}
      <EnquiryButton className="bg-coral text-coral-foreground hover:bg-coral/90" prefill={{ packageId: pkg.id, source: `package: ${pkg.title}` }}>
        <CalendarDays /> <span className="sm:hidden">Availability</span><span className="hidden sm:inline">Check Availability</span>
      </EnquiryButton>
    </>
  );

  return (
    <SiteShell floatingWhatsApp={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative isolate overflow-hidden bg-navy-deep text-primary-foreground">
        {pkg.cover_image_url ? <img src={pkg.cover_image_url} alt={pkg.cover_image_alt || pkg.title} fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" /> : null}
        <div className="bg-hero-overlay absolute inset-0 -z-10" />
        <div className="container-site pb-12 pt-32 sm:pt-48">
          <Breadcrumbs light items={[{ label: "Home", to: "/" }, { label: "All Trips", to: "/trips" }, { label: pkg.title }]} />
          <p className="eyebrow mt-5">{CATEGORY_LABELS[pkg.category] ?? pkg.category}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold sm:text-6xl">{pkg.title}</h1>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-primary-foreground/85">
            {dest ? <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-coral" />{dest.name}, {dest.region}</span> : null}
            <span className="inline-flex items-center gap-2"><Clock className="size-4 text-coral" />{formatDuration(pkg.duration_nights, pkg.duration_days)}</span>
          </div>
        </div>
      </section>

      <div className="container-site grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <Block title="Tour overview">
            <p className="text-lg leading-relaxed text-muted-foreground">{pkg.overview || pkg.summary}</p>
            {pkg.highlights.length ? (
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {pkg.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5 rounded-xl bg-secondary px-4 py-3 text-sm font-medium text-primary"><Mountain className="mt-0.5 size-4 shrink-0 text-coral" />{h}</li>
                ))}
              </ul>
            ) : null}
          </Block>

          <Block title="Day-wise itinerary">
            {days.length ? (
              <ol className="space-y-4">
                {days.map((d) => (
                  <li key={d.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border bg-card p-5">
                    <span className="grid size-12 place-items-center rounded-full bg-navy-deep font-display text-sm font-bold text-primary-foreground">D{d.day_number}</span>
                    <div>
                      <p className="font-display text-lg font-bold text-primary">{d.title || `Day ${d.day_number}`}</p>
                      <ul className="mt-2 space-y-1 text-muted-foreground">
                        {d.details.map((x) => (
                          <li key={x} className="flex gap-2"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-coral" />{x}</li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="rounded-2xl border border-dashed bg-card p-6 text-muted-foreground">The complete day-wise itinerary for this trip is shared by our team when you enquire.</p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {pdf.state === "ready" && pdf.blob ? (
                <Button variant="outline" onClick={() => pdf.blob && void deliverFile(pdf.blob, fileName)}><Download /> Download again</Button>
              ) : (
                <Button variant="outline" onClick={() => void preparePdf()} disabled={pdf.state === "working"}><Download /> {pdf.state === "working" ? "Preparing PDF…" : "Download itinerary PDF"}</Button>
              )}
              {pdf.state === "ready" ? <span className="text-sm text-muted-foreground">Your PDF is ready.</span> : null}
              {pdf.state === "error" ? <span className="text-sm text-destructive">The PDF could not be created. Please try again.</span> : null}
            </div>
          </Block>

          {pkg.accommodation || pkg.transportation || pkg.pickup_point ? (
            <Block title="Stay and transport">
              <div className="grid gap-4 sm:grid-cols-2">
                {pkg.accommodation ? (
                  <div className="rounded-2xl border bg-card p-5"><Hotel className="size-6 text-coral" /><p className="mt-3 font-semibold text-primary">Accommodation</p><p className="mt-1 text-muted-foreground">{pkg.accommodation}</p></div>
                ) : null}
                {pkg.transportation || pkg.pickup_point ? (
                  <div className="rounded-2xl border bg-card p-5"><Bus className="size-6 text-coral" /><p className="mt-3 font-semibold text-primary">Transportation</p><p className="mt-1 text-muted-foreground">{[pkg.transportation, pkg.departure_city ? `Departure from ${pkg.departure_city}` : "", pkg.pickup_point ? `Pickup: ${pkg.pickup_point}` : ""].filter(Boolean).join(" · ")}</p></div>
                ) : null}
              </div>
            </Block>
          ) : null}

          {pkg.inclusions.length || pkg.exclusions.length ? (
            <Block title="Inclusions and exclusions">
              <div className="grid gap-8 sm:grid-cols-2">
                {pkg.inclusions.length ? (
                  <ul className="space-y-2.5">
                    {pkg.inclusions.map((x) => (
                      <li key={x} className="flex gap-2.5 text-foreground"><Check className="mt-0.5 size-5 shrink-0 text-coral" />{x}</li>
                    ))}
                  </ul>
                ) : null}
                {pkg.exclusions.length ? (
                  <ul className="space-y-2.5">
                    {pkg.exclusions.map((x) => (
                      <li key={x} className="flex gap-2.5 text-muted-foreground"><X className="mt-0.5 size-5 shrink-0" />{x}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </Block>
          ) : null}

          {pkg.important_info.length || pkg.difficulty ? (
            <Block title="Important information">
              <ul className="space-y-2.5">
                {pkg.difficulty ? <li className="flex gap-2.5"><Info className="mt-0.5 size-5 shrink-0 text-coral" />Difficulty: {pkg.difficulty}</li> : null}
                {pkg.important_info.map((x) => (
                  <li key={x} className="flex gap-2.5 text-muted-foreground"><Info className="mt-0.5 size-5 shrink-0 text-coral" />{x}</li>
                ))}
              </ul>
            </Block>
          ) : null}

          <Block title="Departure dates and availability">
            {departures.length ? (
              <ul className="divide-y rounded-2xl border bg-card">
                {departures.map((d) => {
                  const soldOut = d.status === "sold_out" || d.seats_available === 0;
                  const price = d.price ?? pkg.starting_price;
                  return (
                    <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
                      <div>
                        <p className="font-semibold text-primary">{formatDate(d.departure_date)}</p>
                        <p className="text-sm text-muted-foreground">
                          {price != null ? `${formatPrice(price + d.peak_surcharge)} per person` : "Price on request"}
                          {soldOut ? " · Sold out" : d.seats_available != null ? ` · ${d.seats_available} seats left` : ""}
                          {d.note ? ` · ${d.note}` : ""}
                        </p>
                      </div>
                      {soldOut ? (
                        <span className="text-sm font-semibold text-muted-foreground">Sold out</span>
                      ) : (
                        <EnquiryButton size="sm" prefill={{ packageId: pkg.id, travelDate: d.departure_date, source: `departure: ${pkg.title}` }}>Enquire</EnquiryButton>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed bg-card p-6 text-muted-foreground">Departure dates are confirmed by our team. Use Check Availability to ask about your preferred date.</p>
            )}
          </Block>

          <Block title="How booking works">
            <ol className="grid gap-4 sm:grid-cols-3">
              {STEPS.map((st, i) => (
                <li key={st.title} className="rounded-2xl bg-secondary p-5">
                  <span className="font-display text-3xl font-extrabold text-coral">{i + 1}</span>
                  <p className="mt-2 font-semibold text-primary">{st.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{st.text}</p>
                </li>
              ))}
            </ol>
            {pkg.payment_terms ? <p className="mt-4 text-muted-foreground">{pkg.payment_terms}</p> : null}
          </Block>

          <Block title="Cancellation policy">
            <p className="whitespace-pre-line text-muted-foreground">
              {pkg.cancellation_policy || "Cancellation and refund terms for this trip are shared in writing by our team before you pay any booking amount."}
            </p>
            <Link to="/cancellation-refund-policy" className="mt-3 inline-block font-medium text-coral hover:underline">Read the cancellation and refund policy</Link>
          </Block>

          <Block title="Frequently asked questions">
            <FaqList faqs={faqs} />
          </Block>

          {reviews.length ? (
            <Block title="Customer reviews">
              <div className="grid gap-4 sm:grid-cols-2">
                {reviews.map((t) => (
                  <figure key={t.id} className="rounded-2xl border bg-card p-5">
                    <blockquote>“{t.content}”</blockquote>
                    <figcaption className="mt-3 text-sm font-semibold text-primary">{t.name}</figcaption>
                  </figure>
                ))}
              </div>
            </Block>
          ) : null}
        </div>

        <aside className="hidden h-fit rounded-3xl border bg-card p-6 shadow-card lg:sticky lg:top-24 lg:block">
          <p className="text-sm text-muted-foreground">{pkg.starting_price == null ? "Pricing" : "Starting from"}</p>
          <p className="font-display text-4xl font-extrabold text-primary">{pkg.starting_price == null ? "On request" : formatPrice(pkg.starting_price)}</p>
          {pkg.starting_price != null ? <p className="text-sm text-muted-foreground">per person</p> : null}
          {pkg.price_note ? <p className="mt-2 text-sm text-muted-foreground">{pkg.price_note}</p> : null}
          <div className="mt-6 grid gap-2.5">{actions}</div>
        </aside>
      </div>

      {related.length ? (
        <section className="bg-secondary py-14">
          <div className="container-site">
            <SectionHeading eyebrow="You may also like" title="Related trips" />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PackageCard key={p.id} pkg={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="no-print sticky bottom-0 z-30 border-t bg-card/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl justify-center gap-2 [&>*]:flex-1">{actions}</div>
      </div>
    </SiteShell>
  );
}

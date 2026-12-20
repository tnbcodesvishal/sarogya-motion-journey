import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ChevronRight, Clock, MapPin } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { EnquiryButton } from "./EnquiryForm";
import { CATEGORY_LABELS, SITE_URL } from "@/lib/site-config";
import { formatDate, formatDuration, formatPrice } from "@/lib/format";
import type { DestinationRow, PackageRow, SiteContent } from "@/lib/queries";

export function SectionHeading({ eyebrow, title, intro, light }: { eyebrow?: string; title: string; intro?: string; light?: boolean }) {
  return (
    <div className="max-w-2xl">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className={`mt-3 text-3xl font-extrabold sm:text-4xl ${light ? "text-primary-foreground" : "text-primary"}`}>{title}</h2>
      {intro ? <p className={`mt-3 text-base ${light ? "text-primary-foreground/75" : "text-muted-foreground"}`}>{intro}</p> : null}
    </div>
  );
}

export type Crumb = { label: string; to?: "/" | "/trips" | "/destinations" };

export function Breadcrumbs({ items, light }: { items: Crumb[]; light?: boolean }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.to ? { item: `${SITE_URL}${c.to}` } : {}),
    })),
  };
  return (
    <nav aria-label="Breadcrumb" className={`text-sm ${light ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1">
            {i > 0 ? <ChevronRight className="size-3.5" aria-hidden="true" /> : null}
            {c.to ? (
              <Link to={c.to} className="hover:text-coral">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

export function PageHero({ eyebrow, title, intro, image, imageAlt, crumbs, children }: { eyebrow?: string; title: string; intro?: string; image?: string; imageAlt?: string; crumbs?: Crumb[]; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep text-primary-foreground">
      {image ? (
        <>
          <img src={image} alt={imageAlt ?? ""} fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
          <div className="bg-hero-overlay absolute inset-0 -z-10" />
        </>
      ) : null}
      <div className={`container-site ${image ? "pb-14 pt-28 sm:pt-40" : "py-14 sm:py-20"}`}>
        {crumbs ? <Breadcrumbs items={crumbs} light /> : null}
        {eyebrow ? <p className="eyebrow mt-5">{eyebrow}</p> : null}
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold sm:text-5xl">{title}</h1>
        {intro ? <p className="mt-4 max-w-2xl text-lg text-primary-foreground/80">{intro}</p> : null}
        {children}
      </div>
    </section>
  );
}

export function PackageCard({ pkg, prefill }: { pkg: PackageRow; prefill?: { travelDate?: string; adults?: number } }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card">
      <Link to="/trips/$slug" params={{ slug: pkg.slug }} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        {pkg.cover_image_url ? (
          <img src={pkg.cover_image_url} alt={pkg.cover_image_alt || pkg.title} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : null}
        <span className="absolute left-3 top-3 rounded-full bg-navy-deep/90 px-3 py-1 text-xs font-semibold text-primary-foreground">
          {CATEGORY_LABELS[pkg.category] ?? pkg.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold text-primary">
          <Link to="/trips/$slug" params={{ slug: pkg.slug }} className="hover:text-coral">
            {pkg.title}
          </Link>
        </h3>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {pkg.duration_days ? (
            <span className="inline-flex items-center gap-1.5"><Clock className="size-4" />{formatDuration(pkg.duration_nights, pkg.duration_days)}</span>
          ) : null}
          {pkg.departure_city ? (
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />From {pkg.departure_city}</span>
          ) : null}
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{pkg.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-xs text-muted-foreground">{pkg.starting_price == null ? "Pricing" : "Starting from"}</p>
            <p className="font-display text-xl font-bold text-primary">{pkg.starting_price == null ? "On request" : formatPrice(pkg.starting_price)}</p>
          </div>
          <div className="flex gap-2">
            <EnquiryButton variant="outline" size="sm" prefill={{ packageId: pkg.id, source: "package card", ...prefill }}>
              Enquire
            </EnquiryButton>
            <Button asChild size="sm" className="bg-coral text-coral-foreground hover:bg-coral/90">
              <Link to="/trips/$slug" params={{ slug: pkg.slug }}>
                Details <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function DestinationCard({ dest, className }: { dest: DestinationRow; className?: string }) {
  return (
    <Link to="/destinations/$slug" params={{ slug: dest.slug }} className={`group relative isolate block overflow-hidden rounded-2xl bg-navy-deep ${className ?? "aspect-[3/4]"}`}>
      {dest.image_url ? (
        <img src={dest.image_url} alt={dest.image_alt || dest.name} loading="lazy" className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 group-hover:scale-110" />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-navy-deep via-navy-deep/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-primary-foreground">
        <p className="text-xs font-semibold uppercase tracking-widest text-coral">{dest.region}</p>
        <p className="mt-1 font-display text-2xl font-bold">{dest.name}</p>
        <p className="mt-1 text-sm text-primary-foreground/80">{dest.tagline}</p>
      </div>
    </Link>
  );
}

export function FaqList({ faqs }: { faqs: { id: string; question: string; answer: string }[] }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {faqs.map((f) => (
        <AccordionItem key={f.id} value={f.id}>
          <AccordionTrigger className="text-left text-base font-semibold text-primary">{f.question}</AccordionTrigger>
          <AccordionContent className="text-base text-muted-foreground">{f.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function DepartureRow({ dep, pkg }: { dep: SiteContent["departures"][number]; pkg: PackageRow }) {
  const soldOut = dep.status === "sold_out" || dep.seats_available === 0;
  const price = dep.price ?? pkg.starting_price;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border bg-card p-4 sm:p-5">
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-coral"><CalendarDays className="size-4" />{formatDate(dep.departure_date)}</p>
        <p className="mt-1 truncate font-display text-lg font-bold text-primary">{pkg.title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {formatDuration(pkg.duration_nights, pkg.duration_days)}
          {price != null ? ` · ${formatPrice(price + dep.peak_surcharge)} per person` : ""}
          {soldOut ? " · Sold out" : dep.seats_available != null ? ` · ${dep.seats_available} seats left` : ""}
        </p>
        {pkg.highlights.length ? <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{pkg.highlights.slice(0, 3).join(" · ")}</p> : null}
      </div>
      <Button asChild variant={soldOut ? "outline" : "default"} className="shrink-0">
        <Link to="/trips/$slug" params={{ slug: pkg.slug }}>View Details</Link>
      </Button>
    </div>
  );
}

export function packagesForDestination(packages: PackageRow[], dest: DestinationRow) {
  const name = dest.name.toLowerCase();
  return packages.filter((p) => p.destination_id === dest.id || p.title.toLowerCase().includes(name));
}

export function ProseText({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
      {text.split(/\n\s*\n/).map((para, i) => (
        <p key={i} className="whitespace-pre-line">
          {para}
        </p>
      ))}
    </div>
  );
}

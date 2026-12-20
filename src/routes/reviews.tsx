import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHero } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/reviews")({
  head: () => pageMeta("Customer Reviews", "Reviews, photos and videos shared by travellers who have journeyed with Sarogya Travels.", "/reviews"),
  component: ReviewsPage,
});

function ReviewsPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const list = data.testimonials;
  return (
    <SiteShell>
      <PageHero eyebrow="Real travellers" title="Customer reviews" intro="Only genuine feedback, shared with each traveller's permission." crumbs={[{ label: "Home", to: "/" }, { label: "Customer Reviews" }]} />
      <section className="container-site py-14">
        {list.length ? (
          <div className="columns-1 gap-6 md:columns-2 lg:columns-3 [&>*]:mb-6">
            {list.map((t) => (
              <figure key={t.id} className="break-inside-avoid rounded-2xl border bg-card p-6 shadow-card">
                {t.video_url ? <video src={t.video_url} controls preload="none" poster={t.photo_url || undefined} playsInline className="mb-4 w-full rounded-xl" /> : t.photo_url ? <img src={t.photo_url} alt={`${t.name} on a Sarogya trip`} loading="lazy" className="mb-4 w-full rounded-xl" /> : null}
                {t.rating ? (
                  <div className="mb-3 flex gap-0.5" aria-label={`${t.rating} out of 5`}>
                    {Array.from({ length: t.rating }, (_, i) => (
                      <Star key={i} className="size-4 fill-coral text-coral" />
                    ))}
                  </div>
                ) : null}
                {t.content ? <blockquote className="text-foreground">“{t.content}”</blockquote> : null}
                <figcaption className="mt-4 text-sm">
                  <span className="font-semibold text-primary">{t.name}</span>
                  {[t.location, t.trip].filter(Boolean).length ? <span className="text-muted-foreground"> · {[t.location, t.trip].filter(Boolean).join(" · ")}</span> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-xl rounded-2xl border border-dashed bg-card p-10 text-center">
            <p className="font-display text-2xl font-bold text-primary">Reviews are on their way</p>
            <p className="mt-2 text-muted-foreground">We publish traveller reviews only with their permission, so this page is still being filled. See moments from our trips on Instagram in the meantime.</p>
            {data.settings.instagram_url ? (
              <Button asChild className="mt-6"><a href={data.settings.instagram_url} target="_blank" rel="noopener noreferrer">See us on Instagram</a></Button>
            ) : null}
          </div>
        )}
      </section>
    </SiteShell>
  );
}

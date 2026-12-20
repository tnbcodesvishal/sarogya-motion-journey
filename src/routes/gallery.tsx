import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHero } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/site-config";

export const Route = createFileRoute("/gallery")({
  head: () => pageMeta("Gallery", "Photos and videos from Sarogya Travels trips: Manali, Kedarnath, Badrinath, Gangotri, Yamunotri and more.", "/gallery"),
  component: GalleryPage,
});

const KINDS = [
  { value: "all", label: "All" },
  { value: "trip", label: "Trips" },
  { value: "destination", label: "Destinations" },
  { value: "customer", label: "Travellers" },
];

function GalleryPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const [kind, setKind] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const items = data.gallery.filter((g) => kind === "all" || g.kind === kind);
  const open = data.gallery.find((g) => g.id === openId);

  return (
    <SiteShell>
      <PageHero eyebrow="Moments" title="Travel gallery" intro="Scenes from the places we travel to." crumbs={[{ label: "Home", to: "/" }, { label: "Gallery" }]} />
      <section className="container-site py-14">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery">
          {KINDS.map((k) => (
            <button key={k.value} type="button" onClick={() => setKind(k.value)} aria-pressed={kind === k.value} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${kind === k.value ? "bg-navy-deep text-primary-foreground" : "bg-secondary text-primary hover:bg-accent"}`}>
              {k.label}
            </button>
          ))}
        </div>
        {items.length ? (
          <div className="mt-8 columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
            {items.map((g) => (
              <button key={g.id} type="button" onClick={() => setOpenId(g.id)} className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl bg-muted text-left">
                {g.video_url ? (
                  <video src={g.video_url} poster={g.image_url || undefined} preload="none" muted playsInline className="w-full" />
                ) : (
                  <img src={g.image_url} alt={g.alt || g.caption} loading="lazy" className="w-full transition-transform duration-500 group-hover:scale-105" />
                )}
                {g.caption ? <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy-deep/90 to-transparent p-3 pt-8 text-sm font-semibold text-primary-foreground">{g.caption}</span> : null}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-muted-foreground">Nothing here yet.</p>
        )}
      </section>
      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-w-4xl border-0 bg-navy-deep p-2 text-primary-foreground">
          <DialogTitle className="sr-only">{open?.caption || "Gallery item"}</DialogTitle>
          <DialogDescription className="sr-only">{open?.alt || open?.caption || "Photo from the gallery"}</DialogDescription>
          {open?.video_url ? (
            <video src={open.video_url} controls autoPlay playsInline className="max-h-[80vh] w-full rounded-lg" />
          ) : open ? (
            <img src={open.image_url} alt={open.alt || open.caption} className="max-h-[80vh] w-full rounded-lg object-contain" />
          ) : null}
          {open?.caption ? <p className="px-2 pb-1 text-sm">{open.caption}</p> : null}
        </DialogContent>
      </Dialog>
    </SiteShell>
  );
}

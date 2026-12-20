import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { PageHero } from "@/components/site/blocks";
import { siteQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/site-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { track } from "@/lib/track";

export const Route = createFileRoute("/contact")({
  head: () => pageMeta("Contact Us", "Plan your trip with Sarogya Travels. Send an enquiry, chat on WhatsApp or call our team.", "/contact"),
  component: ContactPage,
});

function ContactPage() {
  const { data } = useSuspenseQuery(siteQuery);
  const s = data.settings;
  const rows = [
    s.whatsapp_number ? { Icon: MessageCircle, label: "WhatsApp", value: "Chat with our team", href: whatsappUrl(s.whatsapp_number), onClick: () => track("whatsapp_click", { place: "contact" }) } : null,
    s.phone ? { Icon: Phone, label: "Phone", value: s.phone, href: `tel:${s.phone.replace(/\s/g, "")}`, onClick: () => track("phone_click", { place: "contact" }) } : null,
    s.email ? { Icon: Mail, label: "Email", value: s.email, href: `mailto:${s.email}` } : null,
    s.instagram_url ? { Icon: Instagram, label: "Instagram", value: "@sarogyatravels", href: s.instagram_url } : null,
    s.address ? { Icon: MapPin, label: "Office", value: s.address } : null,
    s.support_hours ? { Icon: Clock, label: "Support hours", value: s.support_hours } : null,
  ].filter((r): r is NonNullable<typeof r> => r !== null);

  return (
    <SiteShell>
      <PageHero eyebrow="Plan your journey" title="Contact us" intro="Tell us where you want to go. Our team will reply with an itinerary, availability and booking details." crumbs={[{ label: "Home", to: "/" }, { label: "Contact Us" }]} />
      <section className="container-site grid gap-10 py-14 lg:grid-cols-[1fr_1.3fr]">
        <ul className="h-fit space-y-3">
          {rows.map(({ Icon, label, value, ...rest }) => {
            const inner = (
              <>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-navy-deep text-coral"><Icon className="size-5" /></span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</span>
                  <span className="block whitespace-pre-line break-words font-semibold text-primary">{value}</span>
                </span>
              </>
            );
            return (
              <li key={label}>
                {"href" in rest && rest.href ? (
                  <a href={rest.href} target={rest.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" {...("onClick" in rest ? { onClick: rest.onClick } : {})} className="flex items-center gap-4 rounded-2xl border bg-card p-4 transition-colors hover:border-coral">
                    {inner}
                  </a>
                ) : (
                  <div className="flex items-center gap-4 rounded-2xl border bg-card p-4">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="rounded-3xl border bg-card p-6 shadow-card sm:p-8">
          <h2 className="text-2xl font-extrabold text-primary">Send an enquiry</h2>
          <p className="mb-6 mt-1 text-muted-foreground">Group trip, private tour or something customised — we will plan it with you.</p>
          <EnquiryForm prefill={{ source: "contact page" }} />
        </div>
      </section>
    </SiteShell>
  );
}

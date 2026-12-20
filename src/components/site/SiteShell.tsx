import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Instagram, Facebook, Youtube, Mail, MapPin, Menu, MessageCircle, Phone, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { siteQuery } from "@/lib/queries";
import { LOGO_URL, SITE_NAME, TAGLINE } from "@/lib/site-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { track } from "@/lib/track";

const NAV = [
  { to: "/trips", label: "All Trips" },
  { to: "/group-trips", label: "Group Trips" },
  { to: "/private-trips", label: "Private Trips" },
  { to: "/destinations", label: "Destinations" },
  { to: "/gallery", label: "Gallery" },
  { to: "/reviews", label: "Reviews" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-deep/95 text-primary-foreground backdrop-blur">
      <div className="container-site flex h-16 items-center justify-between gap-4">
        <Link to="/" className="shrink-0" aria-label={`${SITE_NAME} home`}>
          <img src={LOGO_URL} alt={SITE_NAME} width={900} height={307} className="h-9 w-auto sm:h-10" fetchPriority="high" />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium xl:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-primary-foreground/80 transition-colors hover:text-coral"
              activeProps={{ className: "text-coral" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild className="hidden bg-coral text-coral-foreground hover:bg-coral/90 sm:inline-flex">
            <Link to="/contact">Plan Your Journey</Link>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground xl:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="border-white/10 bg-navy-deep text-primary-foreground">
              <SheetTitle className="px-6 pt-6 font-display text-primary-foreground">Menu</SheetTitle>
              <nav className="flex flex-col px-6 pb-6" aria-label="Mobile">
                {NAV.map((n) => (
                  <SheetClose asChild key={n.to}>
                    <Link to={n.to} className="border-b border-white/10 py-3.5 text-lg font-medium" activeProps={{ className: "text-coral" }}>
                      {n.label}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Link to="/faqs" className="py-3.5 text-lg font-medium">
                    FAQs
                  </Link>
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { data } = useSuspenseQuery(siteQuery);
  const s = data.settings;
  const socials = [
    { url: s.instagram_url, label: "Instagram", Icon: Instagram },
    { url: s.facebook_url, label: "Facebook", Icon: Facebook },
    { url: s.youtube_url, label: "YouTube", Icon: Youtube },
  ].filter((x) => x.url);
  return (
    <footer className="bg-navy-deep text-primary-foreground">
      <div className="container-site grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <img src={LOGO_URL} alt={SITE_NAME} width={900} height={307} loading="lazy" className="h-12 w-auto" />
          <p className="mt-4 max-w-xs text-sm text-primary-foreground/70">{TAGLINE}</p>
          <div className="mt-5 flex gap-2">
            {socials.map(({ url, label, Icon }) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full border border-white/15 transition-colors hover:border-coral hover:text-coral">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-coral">Travel</p>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-foreground/80">
            <li><Link to="/trips" className="hover:text-coral">All Trips</Link></li>
            <li><Link to="/group-trips" className="hover:text-coral">Group Trips</Link></li>
            <li><Link to="/private-trips" className="hover:text-coral">Private Trips</Link></li>
            <li><Link to="/destinations" className="hover:text-coral">Destinations</Link></li>
            <li><Link to="/gallery" className="hover:text-coral">Gallery</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-coral">Company</p>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-foreground/80">
            <li><Link to="/about" className="hover:text-coral">About Us</Link></li>
            <li><Link to="/reviews" className="hover:text-coral">Customer Reviews</Link></li>
            <li><Link to="/faqs" className="hover:text-coral">FAQs</Link></li>
            <li><Link to="/contact" className="hover:text-coral">Contact Us</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-coral">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-coral">Terms &amp; Conditions</Link></li>
            <li><Link to="/cancellation-refund-policy" className="hover:text-coral">Cancellation &amp; Refund</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-coral">Get in touch</p>
          <ul className="mt-4 space-y-3 text-sm text-primary-foreground/80">
            {s.phone ? (
              <li className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-coral" /><a href={`tel:${s.phone.replace(/\s/g, "")}`} onClick={() => track("phone_click", { place: "footer" })} className="hover:text-coral">{s.phone}</a></li>
            ) : null}
            {s.whatsapp_number ? (
              <li className="flex gap-2.5"><MessageCircle className="mt-0.5 size-4 shrink-0 text-coral" /><a href={whatsappUrl(s.whatsapp_number)} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { place: "footer" })} className="hover:text-coral">Chat on WhatsApp</a></li>
            ) : null}
            {s.email ? (
              <li className="flex gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-coral" /><a href={`mailto:${s.email}`} className="break-all hover:text-coral">{s.email}</a></li>
            ) : null}
            {s.address ? (
              <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-coral" /><span className="whitespace-pre-line">{s.address}</span></li>
            ) : null}
            {s.support_hours ? (
              <li className="flex gap-2.5"><Clock className="mt-0.5 size-4 shrink-0 text-coral" /><span>{s.support_hours}</span></li>
            ) : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-5 text-xs text-primary-foreground/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <p>7+ years of travel industry experience.</p>
        </div>
      </div>
    </footer>
  );
}

function FloatingWhatsApp() {
  const { data } = useSuspenseQuery(siteQuery);
  const number = data.settings.whatsapp_number;
  if (!number) return null;
  return (
    <a
      href={whatsappUrl(number, "Hello Sarogya Travels! I would like to know more about your trips.")}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", { place: "floating" })}
      aria-label="Enquire on WhatsApp"
      className="no-print fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-whatsapp text-primary shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="size-7" />
    </a>
  );
}

export function SiteShell({ children, floatingWhatsApp = true }: { children: ReactNode; floatingWhatsApp?: boolean }) {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <div className="flex min-h-screen flex-col">
      {data.settings.promo_banner ? (
        <p className="bg-coral px-4 py-2 text-center text-sm font-semibold text-coral-foreground">{data.settings.promo_banner}</p>
      ) : null}
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {floatingWhatsApp ? <FloatingWhatsApp /> : null}
    </div>
  );
}

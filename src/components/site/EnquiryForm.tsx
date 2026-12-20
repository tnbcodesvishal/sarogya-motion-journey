import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { submitEnquiry } from "@/lib/enquiry.functions";
import { enquirySchema } from "@/lib/enquiry-schema";
import { siteQuery } from "@/lib/queries";
import { buildEnquiryMessage, whatsappUrl } from "@/lib/whatsapp";
import { formatDate } from "@/lib/format";
import { track } from "@/lib/track";

export type EnquiryPrefill = { packageId?: string; travelDate?: string; adults?: number; source?: string };

const CUSTOM = "custom";

export function EnquiryForm({ prefill, compact }: { prefill?: EnquiryPrefill; compact?: boolean }) {
  const { data: site } = useSuspenseQuery(siteQuery);
  const send = useServerFn(submitEnquiry);
  const [packageId, setPackageId] = useState(prefill?.packageId ?? CUSTOM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ code: string; waUrl: string } | null>(null);

  // The button stays off until the page is interactive, so an early tap cannot send the form unsaved.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const mutation = useMutation({ mutationFn: send });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    const pkg = site.packages.find((p) => p.id === packageId);
    const packageTitle = pkg?.title ?? "Customised trip";
    const parsed = enquirySchema.safeParse({
      full_name: text("full_name"),
      phone: text("phone"),
      email: text("email").trim(),
      package_id: pkg?.id ?? "",
      package_title: packageTitle,
      travel_date: text("travel_date"),
      adults: Number(text("adults") || 1),
      children: Number(text("children") || 0),
      rooms: Number(text("rooms") || 0),
      requirements: text("requirements"),
      source: prefill?.source ?? (document.referrer ? `referrer: ${document.referrer.slice(0, 150)}` : "website"),
      page_url: window.location.href.slice(0, 500),
      trap: text("company"),
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    const d = parsed.data;
    const waUrl = whatsappUrl(
      site.settings.whatsapp_number,
      buildEnquiryMessage({
        packageName: packageTitle,
        name: d.full_name,
        travelDate: d.travel_date ? formatDate(d.travel_date) : "Flexible",
        travellers: d.adults + d.children,
        rooms: d.rooms,
      }),
    );
    // Open the tab during the click so the browser allows it; it is pointed at WhatsApp once the enquiry is saved.
    const tab = site.settings.whatsapp_number ? window.open("", "_blank") : null;
    mutation.mutate(
      { data: d },
      {
        onSuccess: (res) => {
          if (!res.ok) {
            tab?.close();
            setErrors({ form: "We could not save your enquiry. Please try again." });
            return;
          }
          track("enquiry_submit", { package: packageTitle });
          if (tab) tab.location.href = waUrl;
          setDone({ code: res.code, waUrl });
        },
        onError: () => {
          tab?.close();
          setErrors({ form: "We could not save your enquiry. Please try again." });
        },
      },
    );
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center" data-testid="enquiry-success">
        <CheckCircle2 className="size-12 text-coral" />
        <div>
          <p className="font-display text-xl font-bold text-primary">Enquiry received</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your enquiry ID is <span className="font-semibold text-foreground">{done.code}</span>.
            {site.settings.whatsapp_number ? " Continue on WhatsApp to send us your details." : " Our team will get in touch with you."}
          </p>
        </div>
        {site.settings.whatsapp_number ? (
          <Button asChild size="lg" className="bg-whatsapp text-primary hover:bg-whatsapp/90">
            <a href={done.waUrl} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { place: "enquiry_success" })}>
              <MessageCircle /> Continue on WhatsApp
            </a>
          </Button>
        ) : null}
      </div>
    );
  }

  const err = (k: string) => (errors[k] ? <p className="mt-1 text-xs text-destructive">{errors[k]}</p> : null);

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <div className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <Label htmlFor="enq-name">Full name</Label>
          <Input id="enq-name" name="full_name" autoComplete="name" required className="mt-1.5" />
          {err("full_name")}
        </div>
        <div>
          <Label htmlFor="enq-phone">Phone number</Label>
          <Input id="enq-phone" name="phone" type="tel" autoComplete="tel" required className="mt-1.5" />
          {err("phone")}
        </div>
      </div>
      <div>
        <Label htmlFor="enq-email">Email (optional)</Label>
        <Input id="enq-email" name="email" type="email" autoComplete="email" className="mt-1.5" />
        {err("email")}
      </div>
      <div className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <Label htmlFor="enq-package">Selected package</Label>
          <Select value={packageId} onValueChange={setPackageId}>
            <SelectTrigger id="enq-package" className="mt-1.5 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CUSTOM}>Customised trip</SelectItem>
              {site.packages.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="enq-date">Travel date</Label>
          <Input id="enq-date" name="travel_date" type="date" defaultValue={prefill?.travelDate ?? ""} className="mt-1.5" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label htmlFor="enq-adults">Adults</Label>
          <Input id="enq-adults" name="adults" type="number" min={1} defaultValue={prefill?.adults ?? 2} className="mt-1.5" />
          {err("adults")}
        </div>
        <div>
          <Label htmlFor="enq-children">Children</Label>
          <Input id="enq-children" name="children" type="number" min={0} defaultValue={0} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="enq-rooms">Rooms</Label>
          <Input id="enq-rooms" name="rooms" type="number" min={0} defaultValue={1} className="mt-1.5" />
        </div>
      </div>
      <div>
        <Label htmlFor="enq-req">Additional requirements</Label>
        <Textarea id="enq-req" name="requirements" rows={3} maxLength={1000} className="mt-1.5" />
      </div>
      <div className="hidden" aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {errors["form"] ? <p className="text-sm text-destructive">{errors["form"]}</p> : null}
      <Button type="submit" size="lg" disabled={!ready || mutation.isPending} className="bg-coral text-coral-foreground hover:bg-coral/90">
        <MessageCircle /> {mutation.isPending ? "Sending…" : "Send enquiry"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Your enquiry is saved with our team{site.settings.whatsapp_number ? " and then opens in WhatsApp with your details filled in" : ""}.
      </p>
    </form>
  );
}

export function EnquiryButton({
  children,
  prefill,
  ...props
}: ButtonProps & { children: ReactNode; prefill?: EnquiryPrefill }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button {...props}>{children}</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Plan your trip</DialogTitle>
          <DialogDescription>Share a few details and our team will send the itinerary, availability and booking details.</DialogDescription>
        </DialogHeader>
        <EnquiryForm {...(prefill ? { prefill } : {})} />
      </DialogContent>
    </Dialog>
  );
}

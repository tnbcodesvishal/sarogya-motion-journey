import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle } from "@/components/admin/CrudPage";
import { formatItineraryText, linesToList, parseItineraryText } from "@/lib/itinerary-text";
import { formatDate, formatDuration, formatPrice } from "@/lib/format";
import { deliverFile, downloadBlob } from "@/lib/download";
import { slugify } from "@/lib/admin-db";

export const Route = createFileRoute("/admin/itinerary")({ component: ItineraryPdf });

const NONE = "none";
const EMPTY = { title: "", subtitle: "", customerName: "", travelDates: "", travellers: "", price: "", hotel: "", transport: "", overview: "", itinerary: "", inclusions: "", exclusions: "", notes: "", payment: "", cover: "" };
type Form = typeof EMPTY;

const TEXT_FIELDS: { key: keyof Form; label: string; rows?: number }[] = [
  { key: "title", label: "Itinerary title" },
  { key: "subtitle", label: "Subtitle (e.g. 5 Nights / 6 Days)" },
  { key: "customerName", label: "Customer name" },
  { key: "travelDates", label: "Travel dates" },
  { key: "travellers", label: "Number of travellers" },
  { key: "price", label: "Package price" },
  { key: "hotel", label: "Hotel details" },
  { key: "transport", label: "Transportation" },
  { key: "overview", label: "Overview", rows: 3 },
  { key: "itinerary", label: "Daily itinerary (Day 1: Title, then one point per line)", rows: 10 },
  { key: "inclusions", label: "Inclusions (one per line)", rows: 5 },
  { key: "exclusions", label: "Exclusions (one per line)", rows: 4 },
  { key: "notes", label: "Important information (one per line)", rows: 4 },
  { key: "payment", label: "Payment details", rows: 3 },
];

function ItineraryPdf() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [packageId, setPackageId] = useState(NONE);
  const [enquiryId, setEnquiryId] = useState(NONE);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);

  const options = useQuery({
    queryKey: ["admin", "itinerary-options"],
    queryFn: async () => {
      const [packages, enquiries, settings] = await Promise.all([
        supabase.from("packages").select("*").order("title"),
        supabase.from("enquiries").select("id, code, full_name, travel_date, adults, children, package_id").order("created_at", { ascending: false }).limit(200),
        supabase.from("site_settings").select("*").eq("id", 1).single(),
      ]);
      if (packages.error || enquiries.error || settings.error) throw new Error("Could not load packages and customers");
      return { packages: packages.data, enquiries: enquiries.data, settings: settings.data };
    },
  });

  async function pickPackage(id: string) {
    setPackageId(id);
    setResult(null);
    const pkg = options.data?.packages.find((p) => p.id === id);
    if (!pkg) return;
    const { data: days } = await supabase.from("package_itinerary_days").select("day_number, title, details").eq("package_id", id).order("day_number");
    setForm((f) => ({
      ...f,
      title: pkg.title,
      subtitle: formatDuration(pkg.duration_nights, pkg.duration_days),
      price: pkg.starting_price == null ? "" : `${formatPrice(pkg.starting_price)} per person`,
      hotel: pkg.accommodation,
      transport: [pkg.transportation, pkg.pickup_point ? `Pickup: ${pkg.pickup_point}` : ""].filter(Boolean).join(" - "),
      overview: pkg.overview,
      itinerary: formatItineraryText(days ?? []),
      inclusions: pkg.inclusions.join("\n"),
      exclusions: pkg.exclusions.join("\n"),
      notes: pkg.important_info.join("\n"),
      payment: pkg.payment_terms,
      cover: pkg.cover_image_url,
    }));
  }

  function pickEnquiry(id: string) {
    setEnquiryId(id);
    setResult(null);
    const e = options.data?.enquiries.find((x) => x.id === id);
    if (!e) return;
    setForm((f) => ({ ...f, customerName: e.full_name, travelDates: formatDate(e.travel_date), travellers: String(e.adults + e.children) }));
    if (e.package_id && packageId === NONE) void pickPackage(e.package_id);
  }

  async function generate() {
    const s = options.data?.settings;
    if (!s || !form.title.trim()) {
      toast.error("Add an itinerary title first.");
      return;
    }
    setBusy(true);
    try {
      const { buildItineraryPdf } = await import("@/lib/itinerary-pdf");
      const blob = await buildItineraryPdf({
        title: form.title,
        subtitle: form.subtitle,
        customerName: form.customerName,
        coverImageUrl: form.cover,
        overview: form.overview,
        facts: [["Travel dates", form.travelDates], ["Travellers", form.travellers], ["Package price", form.price], ["Hotel", form.hotel], ["Transportation", form.transport]],
        days: parseItineraryText(form.itinerary),
        inclusions: linesToList(form.inclusions),
        exclusions: linesToList(form.exclusions),
        notes: linesToList(form.notes),
        paymentDetails: form.payment,
        contact: { phone: s.phone, whatsapp: s.whatsapp_number, email: s.email, instagram: s.instagram_url, facebook: s.facebook_url, website: s.site_url, upi: s.upi_id },
      });
      const name = `${slugify(`${form.title} ${form.customerName}`) || "itinerary"}.pdf`;
      setResult({ blob, name });
      downloadBlob(blob, name);
      const { error } = await supabase.from("pdf_itineraries").insert({
        customer_name: form.customerName,
        package_id: packageId === NONE ? null : packageId,
        enquiry_id: enquiryId === NONE ? null : enquiryId,
        data: form,
      });
      if (error) toast.error("PDF created, but it could not be saved to history.");
      else toast.success("Itinerary PDF created");
    } catch (err) {
      console.error(err);
      toast.error("The PDF could not be created.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageTitle title="Itinerary PDF" description="Create a branded itinerary for a customer, then download or share it.">
        <div className="flex gap-2">
          {result ? <Button variant="outline" onClick={() => void deliverFile(result.blob, result.name)}><Share2 /> Download / share</Button> : null}
          <Button onClick={() => void generate()} disabled={busy || !options.data} className="bg-coral text-coral-foreground hover:bg-coral/90"><Download /> {busy ? "Creating…" : "Generate PDF"}</Button>
        </div>
      </PageTitle>
      {options.error ? <p className="text-destructive">{options.error.message}</p> : null}
      <div className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <Label htmlFor="i-pkg">Start from a package</Label>
          <Select value={packageId} onValueChange={(v) => void pickPackage(v)}>
            <SelectTrigger id="i-pkg" className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Choose a package</SelectItem>
              {(options.data?.packages ?? []).map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="i-enq">Customer (from enquiries)</Label>
          <Select value={enquiryId} onValueChange={pickEnquiry}>
            <SelectTrigger id="i-enq" className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Choose a customer</SelectItem>
              {(options.data?.enquiries ?? []).map((e) => (
                <SelectItem key={e.id} value={e.id}>{e.full_name} · {e.code}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {TEXT_FIELDS.map((f) => (
          <div key={f.key} className={f.rows ? "sm:col-span-2" : ""}>
            <Label htmlFor={`i-${f.key}`}>{f.label}</Label>
            {f.rows ? (
              <Textarea id={`i-${f.key}`} rows={f.rows} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="mt-1.5" />
            ) : (
              <Input id={`i-${f.key}`} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="mt-1.5" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

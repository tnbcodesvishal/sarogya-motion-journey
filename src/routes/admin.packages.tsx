import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ListOrdered } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { CrudPage, yesNo, type Field, type Row } from "@/components/admin/CrudPage";
import { useDestinationOptions } from "@/components/admin/usePackageOptions";
import { slugify } from "@/lib/admin-db";
import { formatItineraryText, parseItineraryText } from "@/lib/itinerary-text";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/admin/packages")({ component: Packages });

function ItineraryEditor({ row }: { row: Row }) {
  const qc = useQueryClient();
  const [text, setText] = useState<string | null>(null);

  async function load() {
    const { data, error } = await supabase.from("package_itinerary_days").select("day_number, title, details").eq("package_id", row.id).order("day_number");
    if (error) {
      toast.error(error.message);
      return;
    }
    setText(formatItineraryText(data));
  }

  const save = useMutation({
    mutationFn: async (value: string) => {
      const days = parseItineraryText(value).map((d) => ({ ...d, package_id: row.id }));
      const del = await supabase.from("package_itinerary_days").delete().eq("package_id", row.id);
      if (del.error) throw new Error(del.error.message);
      if (days.length) {
        const ins = await supabase.from("package_itinerary_days").insert(days);
        if (ins.error) throw new Error(ins.error.message);
      }
    },
    onSuccess: () => {
      toast.success("Itinerary saved");
      setText(null);
      void qc.invalidateQueries({ queryKey: ["package"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <>
      <Button variant="ghost" size="icon" aria-label="Edit itinerary" title="Edit itinerary" onClick={() => void load()}><ListOrdered /></Button>
      <Dialog open={text !== null} onOpenChange={(o) => !o && setText(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Itinerary — {String(row["title"])}</DialogTitle>
            <DialogDescription>Start each day with “Day 1: Title”, then one point per line beginning with a dash.</DialogDescription>
          </DialogHeader>
          <Textarea rows={16} value={text ?? ""} onChange={(e) => setText(e.target.value)} placeholder={"Day 1: Delhi departure\n- Overnight journey\n\nDay 2: Arrival in Manali\n- Hotel check-in"} className="font-mono text-sm" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setText(null)}>Cancel</Button>
            <Button disabled={save.isPending} onClick={() => text !== null && save.mutate(text)}>{save.isPending ? "Saving…" : "Save itinerary"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Packages() {
  const destinations = useDestinationOptions();
  const fields: Field[] = [
    { key: "title", label: "Package title", type: "text" },
    { key: "slug", label: "Page address (slug)", type: "text", help: "Leave empty to create it from the title." },
    { key: "destination_id", label: "Destination", type: "select", options: [{ value: "", label: "None" }, ...destinations] },
    { key: "category", label: "Category", type: "select", options: [{ value: "group", label: "Group trip" }, { value: "private", label: "Private trip" }, { value: "pilgrimage", label: "Pilgrimage" }] },
    { key: "duration_nights", label: "Nights", type: "number" },
    { key: "duration_days", label: "Days", type: "number" },
    { key: "starting_price", label: "Starting price (₹ per person)", type: "number", help: "Leave empty to show “On request”." },
    { key: "price_note", label: "Price note", type: "text" },
    { key: "advance_amount", label: "Booking advance (₹)", type: "number" },
    { key: "payment_terms", label: "Payment terms", type: "text" },
    { key: "summary", label: "Short summary", type: "textarea" },
    { key: "overview", label: "Tour overview", type: "textarea" },
    { key: "departure_city", label: "Departure city", type: "text" },
    { key: "pickup_point", label: "Pickup point", type: "text" },
    { key: "transportation", label: "Transportation", type: "text" },
    { key: "accommodation", label: "Accommodation", type: "text" },
    { key: "difficulty", label: "Difficulty / fitness", type: "text" },
    { key: "highlights", label: "Highlights (one per line)", type: "list" },
    { key: "inclusions", label: "Inclusions (one per line)", type: "list" },
    { key: "exclusions", label: "Exclusions (one per line)", type: "list" },
    { key: "important_info", label: "Important information (one per line)", type: "list" },
    { key: "cancellation_policy", label: "Cancellation policy", type: "textarea" },
    { key: "cover_image_url", label: "Cover photo", type: "image" },
    { key: "cover_image_alt", label: "Cover photo description (alt text)", type: "text", wide: true },
    { key: "meta_title", label: "SEO title", type: "text" },
    { key: "meta_description", label: "SEO description", type: "text" },
    { key: "sort_order", label: "Display order", type: "number" },
    { key: "is_published", label: "Published on website", type: "bool" },
    { key: "is_featured", label: "Show in best sellers", type: "bool" },
  ];
  return (
    <CrudPage
      table="packages"
      title="Packages"
      description="Add, edit, price and publish travel packages. Use the list icon to edit a package's day-wise itinerary."
      fields={fields}
      order={{ column: "sort_order", ascending: true }}
      defaults={{ category: "group", is_published: false, is_featured: false, sort_order: 0, duration_nights: 0, duration_days: 0 }}
      prepare={(p) => ({ ...p, slug: slugify(String(p["slug"] || p["title"] || "")), duration_nights: p["duration_nights"] ?? 0, duration_days: p["duration_days"] ?? 0, sort_order: p["sort_order"] ?? 0, category: p["category"] ?? "group", updated_at: new Date().toISOString() })}
      columns={[
        { key: "title", label: "Package" },
        { key: "category", label: "Category" },
        { key: "starting_price", label: "From", render: (r) => formatPrice(r["starting_price"] as number | null) },
        { key: "is_published", label: "Published", render: (r) => yesNo(r["is_published"]) },
        { key: "is_featured", label: "Best seller", render: (r) => yesNo(r["is_featured"]) },
      ]}
      rowActions={(row) => <ItineraryEditor row={row} />}
    />
  );
}

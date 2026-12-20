import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldsForm, PageTitle, toPayload, type Field } from "@/components/admin/CrudPage";
import { adminDb } from "@/lib/admin-db";
import { normaliseWhatsAppNumber } from "@/lib/whatsapp";

export const Route = createFileRoute("/admin/settings")({ component: SettingsPage });

const GROUPS: { title: string; note?: string; fields: Field[] }[] = [
  {
    title: "Homepage",
    fields: [
      { key: "hero_headline", label: "Hero headline", type: "text", wide: true },
      { key: "hero_subheading", label: "Hero subheading", type: "textarea" },
      { key: "hero_image_url", label: "Hero photo", type: "image" },
      { key: "hero_video_url", label: "Hero video (optional, replaces the photo)", type: "video" },
      { key: "promo_banner", label: "Promotional banner (shown above the menu; leave empty to hide)", type: "text", wide: true },
    ],
  },
  {
    title: "Contact details",
    note: "Only filled-in details are shown on the website.",
    fields: [
      { key: "whatsapp_number", label: "WhatsApp number (with country code)", type: "text" },
      { key: "phone", label: "Phone number", type: "text" },
      { key: "email", label: "Business email", type: "text" },
      { key: "support_hours", label: "Customer support hours", type: "text" },
      { key: "address", label: "Office address", type: "textarea" },
      { key: "instagram_url", label: "Instagram link", type: "text" },
      { key: "facebook_url", label: "Facebook link", type: "text" },
      { key: "youtube_url", label: "YouTube link", type: "text" },
      { key: "site_url", label: "Website address", type: "text" },
    ],
  },
  {
    title: "Policy pages",
    fields: [
      { key: "privacy_policy", label: "Privacy Policy", type: "textarea" },
      { key: "terms_conditions", label: "Terms & Conditions", type: "textarea" },
      { key: "refund_policy", label: "Cancellation & Refund Policy", type: "textarea" },
    ],
  },
  {
    title: "Tracking and payments",
    note: "These are saved for when analytics and online payments are switched on. Online payments stay off until a payment gateway is connected.",
    fields: [
      { key: "ga4_id", label: "Google Analytics 4 ID", type: "text" },
      { key: "gtm_id", label: "Google Tag Manager ID", type: "text" },
      { key: "meta_pixel_id", label: "Meta Pixel ID", type: "text" },
      { key: "google_ads_id", label: "Google Ads conversion ID", type: "text" },
      { key: "upi_id", label: "UPI ID (printed on itinerary PDFs)", type: "text" },
    ],
  },
];
const ALL_FIELDS = GROUPS.flatMap((g) => g.fields);

function SettingsPage() {
  const qc = useQueryClient();
  const [values, setValues] = useState<Record<string, unknown> | null>(null);
  const settings = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data, error } = await adminDb.from("site_settings").select("*").eq("id", 1).single();
      if (error) throw new Error(error.message);
      return data as Record<string, unknown>;
    },
  });
  useEffect(() => {
    if (settings.data && !values) setValues(settings.data);
  }, [settings.data, values]);

  const save = useMutation({
    mutationFn: async (v: Record<string, unknown>) => {
      const payload = toPayload(ALL_FIELDS, v);
      payload["whatsapp_number"] = normaliseWhatsAppNumber(String(payload["whatsapp_number"] ?? ""));
      payload["updated_at"] = new Date().toISOString();
      const { error } = await adminDb.from("site_settings").update(payload).eq("id", 1);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Settings saved");
      void qc.invalidateQueries({ queryKey: ["site"] });
      void qc.invalidateQueries({ queryKey: ["admin", "settings"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div>
      <PageTitle title="Settings" description="Homepage content, contact details, policies and tracking IDs.">
        <Button disabled={!values || save.isPending} onClick={() => values && save.mutate(values)} className="bg-coral text-coral-foreground hover:bg-coral/90">{save.isPending ? "Saving…" : "Save settings"}</Button>
      </PageTitle>
      {settings.error ? <p className="text-destructive">{settings.error.message}</p> : null}
      {values ? (
        <div className="space-y-6">
          {GROUPS.map((g) => (
            <section key={g.title} className="rounded-2xl border bg-card p-5 sm:p-6">
              <h2 className="text-xl font-bold text-primary">{g.title}</h2>
              {g.note ? <p className="mt-1 text-sm text-muted-foreground">{g.note}</p> : null}
              <div className="mt-5">
                <FieldsForm fields={g.fields} values={values} onChange={(k, v) => setValues((cur) => (cur ? { ...cur, [k]: v } : cur))} />
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">Loading…</p>
      )}
    </div>
  );
}

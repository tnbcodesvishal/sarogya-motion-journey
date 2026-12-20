import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { enquirySchema } from "./enquiry-schema";

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => enquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const { data: row, error } = await supabaseAdmin
      .from("enquiries")
      .insert({
        id,
        full_name: data.full_name,
        phone: data.phone,
        email: data.email,
        package_id: data.package_id || null,
        package_title: data.package_title,
        travel_date: data.travel_date || null,
        adults: data.adults,
        children: data.children,
        rooms: data.rooms,
        requirements: data.requirements,
        source: data.source,
        page_url: data.page_url,
        notes: data.trap ? "Possible spam: hidden field was filled." : "",
      })
      .select("code")
      .single();
    if (error || !row) {
      console.error("[enquiry] insert failed", error?.message);
      return { ok: false as const };
    }
    if (!data.trap) {
      const result = await notifyOwner(
        {
          subject: `New trip enquiry ${row.code}`,
          text: [
            `Enquiry ID: ${row.code}`,
            `Name: ${data.full_name}`,
            `Phone: ${data.phone}`,
            `Email: ${data.email || "-"}`,
            `Package: ${data.package_title || "-"}`,
            `Travel date: ${data.travel_date || "-"}`,
            `Adults: ${data.adults}, Children: ${data.children}, Rooms: ${data.rooms}`,
            "",
            data.requirements,
          ].join("\n"),
          ...(data.email ? { replyTo: data.email } : {}),
        },
        { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `enquiry-${id}` },
      );
      console.log("owner notification", JSON.stringify(result));
    }
    return { ok: true as const, code: row.code };
  });

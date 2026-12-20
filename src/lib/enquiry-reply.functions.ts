import { createServerFn } from "@tanstack/react-start";
import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildReplyBrief, REPLY_INSTRUCTIONS } from "./reply-brief";

type Result = { ok: true; draft: string } | { ok: false; error: string };

/** Drafts a reply to one enquiry for an admin to review. The draft is saved on the enquiry; nothing is sent to the customer. */
export const draftEnquiryReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ enquiryId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }): Promise<Result> => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) return { ok: false, error: "Only admins can draft replies." };

    const { data: enquiry, error } = await supabase
      .from("enquiries")
      .select("id, code, full_name, package_id, package_title, travel_date, adults, children, rooms, requirements")
      .eq("id", data.enquiryId)
      .maybeSingle();
    if (error || !enquiry) return { ok: false, error: "This enquiry could not be found." };

    const [pkg, departures] = enquiry.package_id
      ? await Promise.all([
          supabase
            .from("packages")
            .select("title, duration_nights, duration_days, starting_price, price_note, advance_amount, departure_city, pickup_point, transportation, accommodation, inclusions")
            .eq("id", enquiry.package_id)
            .maybeSingle()
            .then((r) => r.data),
          supabase
            .from("departures")
            .select("departure_date, price, peak_surcharge, seats_available, status")
            .eq("package_id", enquiry.package_id)
            .in("status", ["open", "sold_out"])
            .gte("departure_date", new Date().toISOString().slice(0, 10))
            .order("departure_date")
            .limit(8)
            .then((r) => r.data ?? []),
        ])
      : [null, []];

    let draft = "";
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: REPLY_INSTRUCTIONS,
        input: buildReplyBrief({ enquiry, pkg, departures }),
        reasoning: { effort: "low" },
      });
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") draft += event.delta;
        else if (event.type === "response.refusal.done") return { ok: false, error: "The AI declined to draft a reply for this enquiry. Please write it yourself." };
      }
    } catch (err) {
      if (err instanceof GatewayError) {
        console.error("[enquiry-reply] gateway error", JSON.stringify({ code: err.code, status: err.httpStatus, outcome: err.outcome, ids: err.ids }));
        if (err instanceof PaymentRequiredError) return { ok: false, error: "AI credits have run out for this workspace. Add credits, then try again." };
        if (err instanceof RateLimitError) return { ok: false, error: "The AI is busy right now. Please try again in a minute." };
        return { ok: false, error: "The AI could not draft a reply just now. Please try again." };
      }
      throw err;
    }
    draft = draft.trim();
    if (!draft) return { ok: false, error: "The AI returned an empty draft. Please try again." };

    const { error: saveError } = await supabase.from("enquiries").update({ reply_draft: draft }).eq("id", enquiry.id);
    if (saveError) console.error("[enquiry-reply] could not save draft", saveError.message);
    return { ok: true, draft };
  });

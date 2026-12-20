import { describe, expect, it } from "vitest";
import { buildReplyBrief, type ReplyFacts } from "@/lib/reply-brief";

const enquiry: ReplyFacts["enquiry"] = { code: "SGY-TEST0001", full_name: "Asha Verma", package_title: "Rishikesh Group Trip", travel_date: null, adults: 2, children: 0, rooms: 1, requirements: "" };
const pkg: NonNullable<ReplyFacts["pkg"]> = {
  title: "Rishikesh Group Trip", duration_nights: 2, duration_days: 3, starting_price: 5000, price_note: "Standard", advance_amount: null,
  departure_city: "Delhi", pickup_point: null, transportation: null, accommodation: null, inclusions: [],
};

describe("AI reply brief", () => {
  it("gives the AI the package price set in the admin area", () => {
    expect(buildReplyBrief({ enquiry, pkg, departures: [] })).toContain("Starting price: Rs 5,000 per person (Standard)");
  });

  it("tells the AI not to state a price when none is set", () => {
    const brief = buildReplyBrief({ enquiry, pkg: { ...pkg, starting_price: null }, departures: [] });
    expect(brief).toContain("Do not state any price");
    expect(brief).not.toContain("Rs ");
  });

  it("tells the AI not to mention dates when no departure is confirmed", () => {
    expect(buildReplyBrief({ enquiry, pkg, departures: [] })).toContain("Do not mention any departure date");
  });

  it("lists only the departures it is given, with the peak-date extra added", () => {
    const brief = buildReplyBrief({ enquiry, pkg, departures: [{ departure_date: "2027-01-11", price: 5000, peak_surcharge: 1000, seats_available: 6, status: "open" }] });
    expect(brief).toContain("- 2027-01-11: Rs 6,000 per person, 6 seats left");
  });
});

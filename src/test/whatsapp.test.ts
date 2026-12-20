import { describe, expect, it } from "vitest";
import { buildEnquiryMessage, normaliseWhatsAppNumber, whatsappUrl } from "@/lib/whatsapp";
import { parseItineraryText } from "@/lib/itinerary-text";

describe("WhatsApp enquiry message", () => {
  it("matches the wording the business specified", () => {
    const msg = buildEnquiryMessage({
      packageName: "Manali – Kasol Group Trip",
      name: "Asha",
      travelDate: "25 Dec 2026",
      travellers: 4,
      rooms: 2,
    });
    expect(msg).toBe(
      "Hello Sarogya Travels!\n\nI am interested in booking your Manali – Kasol Group Trip.\n\nName: Asha\nTravel Date: 25 Dec 2026\nNumber of Travellers: 4\nNumber of Rooms: 2\n\nPlease share the complete itinerary, availability and booking details.",
    );
  });

  it("sends enquiries to the business number with the India country code", () => {
    expect(normaliseWhatsAppNumber("8383920977")).toBe("918383920977");
    expect(whatsappUrl("+91 83839 20977", "Hi")).toBe("https://wa.me/918383920977?text=Hi");
  });
});

describe("itinerary text", () => {
  it("reads day headings and their points", () => {
    expect(parseItineraryText("Day 1: Delhi departure\n- Overnight journey\n\nDay 2: Manali\n- Hotel check-in")).toEqual([
      { day_number: 1, title: "Delhi departure", details: ["Overnight journey"] },
      { day_number: 2, title: "Manali", details: ["Hotel check-in"] },
    ]);
  });
});

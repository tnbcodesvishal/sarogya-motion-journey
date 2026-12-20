export type EnquiryMessageInput = {
  packageName: string;
  name: string;
  travelDate: string;
  travellers: number;
  rooms: number;
};

/** The pre-filled WhatsApp message sent after an enquiry, as the business specified it. */
export function buildEnquiryMessage(e: EnquiryMessageInput): string {
  return [
    "Hello Sarogya Travels!",
    "",
    `I am interested in booking your ${e.packageName}.`,
    "",
    `Name: ${e.name}`,
    `Travel Date: ${e.travelDate}`,
    `Number of Travellers: ${e.travellers}`,
    `Number of Rooms: ${e.rooms}`,
    "",
    "Please share the complete itinerary, availability and booking details.",
  ].join("\n");
}

/** Digits only; a bare 10-digit Indian mobile number gets the 91 country code. */
export function normaliseWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export function whatsappUrl(number: string, text?: string): string {
  const base = `https://wa.me/${normaliseWhatsAppNumber(number)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

import { LOGO_URL, SITE_NAME, TAGLINE } from "./site-config";

export type ItineraryPdfData = {
  title: string;
  subtitle?: string;
  customerName?: string;
  coverImageUrl?: string;
  overview?: string;
  facts: [string, string][];
  days: { day_number: number; title: string; details: string[] }[];
  inclusions: string[];
  exclusions: string[];
  notes: string[];
  paymentDetails?: string;
  contact: { phone: string; whatsapp: string; email: string; instagram: string; facebook: string; website: string; upi: string };
};

const NAVY: [number, number, number] = [17, 38, 76];
const CORAL: [number, number, number] = [255, 115, 80];
const IVORY: [number, number, number] = [247, 239, 229];
const TEXT: [number, number, number] = [45, 52, 70];

async function loadImage(src: string, crop?: number): Promise<{ data: string; ratio: number } | null> {
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    await img.decode();
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    let sx = 0;
    let sy = 0;
    if (crop) {
      if (sw / sh > crop) {
        const w = sh * crop;
        sx = (sw - w) / 2;
        sw = w;
      } else {
        const h = sw / crop;
        sy = (sh - h) / 2;
        sh = h;
      }
    }
    const scale = Math.min(1, 1600 / sw);
    const c = document.createElement("canvas");
    c.width = Math.round(sw * scale);
    c.height = Math.round(sh * scale);
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return { data: crop ? c.toDataURL("image/jpeg", 0.82) : c.toDataURL("image/png"), ratio: c.width / c.height };
  } catch {
    return null;
  }
}

// The built-in PDF fonts have no rupee sign.
const clean = (s: string) => s.replace(/₹\s?/g, "Rs. ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');

export async function buildItineraryPdf(d: ItineraryPdfData): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const H = 297;
  const M = 16;
  const TOP = 30;
  const BOTTOM = H - 22;
  let y = TOP;

  const [logo, cover] = await Promise.all([loadImage(LOGO_URL), d.coverImageUrl ? loadImage(d.coverImageUrl, (W - 2 * M) / 72) : null]);

  const space = (h: number) => {
    if (y + h > BOTTOM) {
      doc.addPage();
      y = TOP;
    }
  };
  const heading = (text: string) => {
    space(16);
    y += 4;
    doc.setFillColor(...CORAL);
    doc.rect(M, y - 4.2, 1.6, 5.6, "F");
    doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...NAVY);
    doc.text(clean(text).toUpperCase(), M + 4.5, y);
    y += 7;
  };
  const para = (text: string, indent = 0) => {
    doc.setFont("helvetica", "normal").setFontSize(10.5).setTextColor(...TEXT);
    for (const line of doc.splitTextToSize(clean(text), W - 2 * M - indent) as string[]) {
      space(5.4);
      doc.text(line, M + indent, y);
      y += 5.4;
    }
  };
  const bullets = (items: string[]) => {
    for (const item of items) {
      space(5.4);
      doc.setFillColor(...CORAL);
      doc.circle(M + 1.4, y - 1.3, 0.8, "F");
      para(item, 5);
    }
    y += 2;
  };

  if (cover) {
    doc.addImage(cover.data, "JPEG", M, y, W - 2 * M, 72);
    y += 84;
  }
  doc.setFont("helvetica", "bold").setFontSize(22).setTextColor(...NAVY);
  for (const line of doc.splitTextToSize(clean(d.title), W - 2 * M) as string[]) {
    doc.text(line, M, y);
    y += 9;
  }
  if (d.subtitle) {
    doc.setFont("helvetica", "normal").setFontSize(12).setTextColor(...CORAL);
    doc.text(clean(d.subtitle), M, y);
    y += 7;
  }
  if (d.customerName) {
    doc.setFont("helvetica", "normal").setFontSize(11).setTextColor(...TEXT);
    doc.text(`Prepared for ${clean(d.customerName)}`, M, y);
    y += 7;
  }

  const facts = d.facts.filter(([, v]) => v.trim());
  if (facts.length) {
    y += 2;
    const colW = (W - 2 * M) / 2;
    const rows = Math.ceil(facts.length / 2);
    const rowH = 17;
    space(rows * rowH + 6);
    doc.setFillColor(...IVORY);
    doc.roundedRect(M, y, W - 2 * M, rows * rowH + 4, 3, 3, "F");
    facts.forEach(([label, value], i) => {
      const x = M + 5 + (i % 2) * colW;
      const yy = y + 7 + Math.floor(i / 2) * rowH;
      doc.setFont("helvetica", "bold").setFontSize(7.5).setTextColor(...CORAL);
      doc.text(clean(label).toUpperCase(), x, yy);
      doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...NAVY);
      doc.text((doc.splitTextToSize(clean(value), colW - 10) as string[]).slice(0, 2), x, yy + 5);
    });
    y += rows * rowH + 10;
  }

  if (d.overview) {
    heading("Tour overview");
    para(d.overview);
    y += 2;
  }
  if (d.days.length) {
    heading("Day-wise itinerary");
    for (const day of d.days) {
      space(14);
      doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(...NAVY);
      doc.text(clean(`Day ${day.day_number}${day.title ? ` - ${day.title}` : ""}`), M, y);
      y += 6;
      bullets(day.details);
    }
  }
  if (d.inclusions.length) {
    heading("Inclusions");
    bullets(d.inclusions);
  }
  if (d.exclusions.length) {
    heading("Exclusions");
    bullets(d.exclusions);
  }
  if (d.notes.length) {
    heading("Important information");
    bullets(d.notes);
  }
  if (d.paymentDetails || d.contact.upi) {
    heading("Payment details");
    if (d.paymentDetails) para(d.paymentDetails);
    if (d.contact.upi) para(`UPI ID: ${d.contact.upi}`);
    y += 2;
  }

  // Closing contact block
  const lines: [string, string][] = (
    [
      ["Phone", d.contact.phone],
      ["WhatsApp", d.contact.whatsapp ? `+${d.contact.whatsapp}` : ""],
      ["Email", d.contact.email],
      ["Instagram", d.contact.instagram.replace(/^https?:\/\/(www\.)?/, "")],
      ["Facebook", d.contact.facebook.replace(/^https?:\/\/(www\.)?/, "")],
      ["Website", d.contact.website.replace(/^https?:\/\//, "")],
    ] as [string, string][]
  ).filter(([, v]) => v);
  const blockH = 26 + lines.length * 6.5;
  space(blockH + 6);
  y += 4;
  doc.setFillColor(...NAVY);
  doc.roundedRect(M, y, W - 2 * M, blockH, 3, 3, "F");
  doc.setFont("helvetica", "bold").setFontSize(14).setTextColor(...IVORY);
  doc.text("Ready when you are.", M + 8, y + 11);
  doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(...CORAL);
  doc.text(TAGLINE, M + 8, y + 17);
  lines.forEach(([label, value], i) => {
    const yy = y + 26 + i * 6.5;
    doc.setFillColor(...CORAL);
    doc.circle(M + 9.5, yy - 1.3, 1.5, "F");
    doc.setFont("helvetica", "bold").setFontSize(9.5).setTextColor(...IVORY);
    doc.text(label, M + 14, yy);
    doc.setFont("helvetica", "normal");
    doc.text(clean(value), M + 38, yy);
  });

  // Branding and contact details on every page
  const pages = doc.getNumberOfPages();
  const footer = [d.contact.phone, d.contact.email, d.contact.website.replace(/^https?:\/\//, "")].filter(Boolean).join("   |   ");
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, W, 20, "F");
    if (logo) doc.addImage(logo.data, "PNG", M, 4, 12 * logo.ratio, 12);
    else {
      doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...IVORY);
      doc.text(SITE_NAME, M, 12.5);
    }
    doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...IVORY);
    doc.text(TAGLINE, W - M, 12, { align: "right" });
    doc.setDrawColor(...CORAL).setLineWidth(0.5);
    doc.line(M, H - 15, W - M, H - 15);
    doc.setFontSize(8.5).setTextColor(...TEXT);
    doc.text(`${SITE_NAME}   |   ${footer}`, M, H - 9.5);
    doc.text(`${p} / ${pages}`, W - M, H - 9.5, { align: "right" });
  }
  return doc.output("blob");
}

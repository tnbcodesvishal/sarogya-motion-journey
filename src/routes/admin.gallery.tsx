import { createFileRoute } from "@tanstack/react-router";
import { CrudPage, yesNo, type Field } from "@/components/admin/CrudPage";

export const Route = createFileRoute("/admin/gallery")({ component: Gallery });

const fields: Field[] = [
  { key: "image_url", label: "Photo (or video cover)", type: "image" },
  { key: "video_url", label: "Video (optional)", type: "video" },
  { key: "caption", label: "Caption", type: "text" },
  { key: "alt", label: "Description (alt text)", type: "text" },
  { key: "kind", label: "Type", type: "select", options: [{ value: "trip", label: "Trip photograph" }, { value: "destination", label: "Destination image" }, { value: "customer", label: "Customer experience" }] },
  { key: "sort_order", label: "Display order", type: "number" },
  { key: "is_published", label: "Published on website", type: "bool" },
];

function Gallery() {
  return (
    <CrudPage
      table="gallery_items"
      title="Gallery"
      description="Trip photographs, videos, customer experiences and destination images."
      fields={fields}
      order={{ column: "sort_order", ascending: true }}
      defaults={{ kind: "trip", is_published: true, sort_order: 0 }}
      prepare={(p) => ({ ...p, sort_order: p["sort_order"] ?? 0, kind: p["kind"] ?? "trip" })}
      columns={[
        { key: "image_url", label: "Preview", render: (r) => (r["image_url"] ? <img src={String(r["image_url"])} alt="" className="h-12 w-16 rounded object-cover" /> : "Video") },
        { key: "caption", label: "Caption" },
        { key: "kind", label: "Type" },
        { key: "is_published", label: "Published", render: (r) => yesNo(r["is_published"]) },
      ]}
    />
  );
}

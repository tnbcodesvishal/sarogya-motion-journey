import { createFileRoute } from "@tanstack/react-router";
import { CrudPage, yesNo, type Field } from "@/components/admin/CrudPage";

export const Route = createFileRoute("/admin/reviews")({ component: Reviews });

const fields: Field[] = [
  { key: "name", label: "Traveller name", type: "text" },
  { key: "location", label: "City", type: "text" },
  { key: "trip", label: "Trip", type: "text" },
  { key: "rating", label: "Rating (1–5, optional)", type: "number" },
  { key: "content", label: "Review", type: "textarea" },
  { key: "photo_url", label: "Photo", type: "image" },
  { key: "video_url", label: "Video testimonial", type: "video" },
  { key: "has_permission", label: "Traveller gave permission to publish", type: "bool" },
  { key: "is_approved", label: "Approved (visible on website)", type: "bool" },
  { key: "is_featured", label: "Featured on homepage", type: "bool" },
];

function Reviews() {
  return (
    <CrudPage
      table="testimonials"
      title="Reviews"
      description="Add genuine reviews only. A review appears on the website once it is approved and the traveller has given permission."
      fields={fields}
      order={{ column: "created_at", ascending: false }}
      defaults={{ has_permission: false, is_approved: false, is_featured: false }}
      prepare={(p) => ({ ...p, is_approved: Boolean(p["is_approved"]) && Boolean(p["has_permission"]) })}
      columns={[
        { key: "name", label: "Traveller" },
        { key: "trip", label: "Trip" },
        { key: "has_permission", label: "Permission", render: (r) => yesNo(r["has_permission"]) },
        { key: "is_approved", label: "Approved", render: (r) => yesNo(r["is_approved"]) },
        { key: "is_featured", label: "Featured", render: (r) => yesNo(r["is_featured"]) },
      ]}
    />
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { CrudPage, yesNo, type Field } from "@/components/admin/CrudPage";
import { slugify } from "@/lib/admin-db";

export const Route = createFileRoute("/admin/destinations")({ component: Destinations });

const fields: Field[] = [
  { key: "name", label: "Name", type: "text" },
  { key: "slug", label: "Page address (slug)", type: "text", help: "Leave empty to create it from the name." },
  { key: "region", label: "State / region", type: "text" },
  { key: "tagline", label: "Tagline", type: "text" },
  { key: "description", label: "Description", type: "textarea" },
  { key: "image_url", label: "Photo", type: "image" },
  { key: "image_alt", label: "Photo description (alt text)", type: "text", wide: true },
  { key: "meta_title", label: "SEO title", type: "text" },
  { key: "meta_description", label: "SEO description", type: "text" },
  { key: "sort_order", label: "Display order", type: "number" },
  { key: "is_featured", label: "Featured on homepage", type: "bool" },
  { key: "is_published", label: "Published on website", type: "bool" },
];

function Destinations() {
  return (
    <CrudPage
      table="destinations"
      title="Destinations"
      fields={fields}
      order={{ column: "sort_order", ascending: true }}
      defaults={{ is_featured: true, is_published: true, sort_order: 0 }}
      prepare={(p) => ({ ...p, slug: slugify(String(p["slug"] || p["name"] || "")), sort_order: p["sort_order"] ?? 0 })}
      columns={[
        { key: "name", label: "Destination" },
        { key: "region", label: "Region" },
        { key: "is_featured", label: "Homepage", render: (r) => yesNo(r["is_featured"]) },
        { key: "is_published", label: "Published", render: (r) => yesNo(r["is_published"]) },
      ]}
    />
  );
}

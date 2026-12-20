import { createFileRoute } from "@tanstack/react-router";
import { CrudPage, type Field } from "@/components/admin/CrudPage";
import { usePackageOptions } from "@/components/admin/usePackageOptions";

export const Route = createFileRoute("/admin/faqs")({ component: Faqs });

function Faqs() {
  const packages = usePackageOptions();
  const fields: Field[] = [
    { key: "question", label: "Question", type: "text", wide: true },
    { key: "answer", label: "Answer", type: "textarea" },
    { key: "package_id", label: "Shown on", type: "select", options: [{ value: "", label: "General FAQ page" }, ...packages] },
    { key: "sort_order", label: "Display order", type: "number" },
  ];
  return (
    <CrudPage
      table="faqs"
      title="FAQs"
      description="General questions appear on the FAQ page; package questions appear on that package's page."
      fields={fields}
      order={{ column: "sort_order", ascending: true }}
      defaults={{ sort_order: 0 }}
      prepare={(p) => ({ ...p, sort_order: p["sort_order"] ?? 0 })}
      columns={[
        { key: "question", label: "Question" },
        { key: "package_id", label: "Shown on", render: (r) => packages.find((p) => p.value === r["package_id"])?.label ?? "General" },
      ]}
    />
  );
}

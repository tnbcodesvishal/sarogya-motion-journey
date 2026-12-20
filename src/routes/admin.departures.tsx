import { createFileRoute } from "@tanstack/react-router";
import { CrudPage, type Field } from "@/components/admin/CrudPage";
import { usePackageOptions } from "@/components/admin/usePackageOptions";
import { formatDate, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/admin/departures")({ component: Departures });

const STATUS: Record<string, string> = { open: "Open for booking", closed: "Closed (hidden)", sold_out: "Sold out" };

function Departures() {
  const packages = usePackageOptions();
  const fields: Field[] = [
    { key: "package_id", label: "Package", type: "select", options: packages },
    { key: "departure_date", label: "Departure date", type: "date" },
    { key: "price", label: "Price (₹ per person)", type: "number", help: "Leave empty to use the package's starting price." },
    { key: "peak_surcharge", label: "Peak-date extra (₹)", type: "number" },
    { key: "total_seats", label: "Total seats", type: "number" },
    { key: "seats_available", label: "Seats available", type: "number" },
    { key: "status", label: "Status", type: "select", options: Object.entries(STATUS).map(([value, label]) => ({ value, label })) },
    { key: "note", label: "Note shown to visitors", type: "text" },
  ];
  return (
    <CrudPage
      table="departures"
      title="Departures"
      description="Only departures marked “Open” or “Sold out” with a future date are shown on the website."
      fields={fields}
      order={{ column: "departure_date", ascending: true }}
      defaults={{ status: "closed", peak_surcharge: 0 }}
      prepare={(p) => ({ ...p, peak_surcharge: p["peak_surcharge"] ?? 0, status: p["status"] ?? "closed" })}
      columns={[
        { key: "departure_date", label: "Date", render: (r) => formatDate(String(r["departure_date"] ?? "")) },
        { key: "package_id", label: "Package", render: (r) => packages.find((p) => p.value === r["package_id"])?.label ?? "" },
        { key: "price", label: "Price", render: (r) => (r["price"] == null ? "Package price" : formatPrice(Number(r["price"]) + Number(r["peak_surcharge"] ?? 0))) },
        { key: "seats_available", label: "Seats left", render: (r) => String(r["seats_available"] ?? "—") },
        { key: "status", label: "Status", render: (r) => STATUS[String(r["status"])] ?? String(r["status"]) },
      ]}
    />
  );
}

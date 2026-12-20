import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle } from "@/components/admin/CrudPage";
import { formatDate, formatPrice, todayIso } from "@/lib/format";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

async function count(status?: string) {
  let q = supabase.from("enquiries").select("id", { count: "exact", head: true });
  if (status) q = q.eq("status", status);
  const { count: n, error } = await q;
  if (error) throw new Error(error.message);
  return n ?? 0;
}

function Dashboard() {
  const stats = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => {
      const [total, fresh, confirmed, followUp, revenue, popular, upcoming] = await Promise.all([
        count(),
        count("new"),
        count("confirmed"),
        count("follow_up"),
        supabase.rpc("verified_revenue"),
        supabase.rpc("enquiry_package_counts"),
        supabase.from("departures").select("id, departure_date, status, seats_available, packages(title)").gte("departure_date", todayIso()).order("departure_date").limit(8),
      ]);
      if (revenue.error || popular.error || upcoming.error) throw new Error("Dashboard could not be loaded");
      return { total, fresh, confirmed, followUp, revenue: Number(revenue.data ?? 0), popular: popular.data ?? [], upcoming: upcoming.data ?? [] };
    },
  });
  const d = stats.data;
  const cards = d
    ? [
        { label: "Total enquiries", value: String(d.total) },
        { label: "New leads", value: String(d.fresh) },
        { label: "Confirmed bookings", value: String(d.confirmed) },
        { label: "Pending follow-ups", value: String(d.followUp) },
        { label: "Revenue (verified payments)", value: formatPrice(d.revenue) },
        { label: "Conversion", value: d.total ? `${Math.round((d.confirmed / d.total) * 100)}%` : "—" },
      ]
    : [];

  return (
    <div>
      <PageTitle title="Dashboard" description="Leads, bookings and departures at a glance." />
      {stats.isLoading ? <p className="text-muted-foreground">Loading…</p> : null}
      {stats.error ? <p className="text-destructive">{stats.error.message}</p> : null}
      {d ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((c) => (
              <div key={c.label} className="rounded-2xl border bg-card p-5">
                <p className="text-sm text-muted-foreground">{c.label}</p>
                <p className="mt-1 font-display text-3xl font-extrabold text-primary">{c.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border bg-card p-5">
              <h2 className="text-lg font-bold text-primary">Popular packages</h2>
              {d.popular.length ? (
                <ul className="mt-3 divide-y">
                  {d.popular.map((p) => (
                    <li key={p.package_title} className="flex justify-between gap-3 py-2.5"><span className="truncate">{p.package_title}</span><span className="font-semibold text-primary">{p.total} enquiries</span></li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-muted-foreground">No enquiries yet.</p>
              )}
              <Link to="/admin/enquiries" className="mt-4 inline-block text-sm font-semibold text-coral hover:underline">Open enquiries</Link>
            </section>
            <section className="rounded-2xl border bg-card p-5">
              <h2 className="text-lg font-bold text-primary">Upcoming departures</h2>
              {d.upcoming.length ? (
                <ul className="mt-3 divide-y">
                  {d.upcoming.map((u) => (
                    <li key={u.id} className="flex justify-between gap-3 py-2.5">
                      <span className="truncate">{formatDate(u.departure_date)} · {u.packages?.title ?? ""}</span>
                      <span className="shrink-0 text-sm text-muted-foreground">{u.status === "closed" ? "Not published" : u.status === "sold_out" ? "Sold out" : u.seats_available != null ? `${u.seats_available} seats` : "Open"}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-muted-foreground">No upcoming departures.</p>
              )}
              <Link to="/admin/departures" className="mt-4 inline-block text-sm font-semibold text-coral hover:underline">Manage departures</Link>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}

import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Download, MessageCircle, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { PageTitle } from "@/components/admin/CrudPage";
import { ENQUIRY_STATUSES } from "@/lib/site-config";
import { formatDate } from "@/lib/format";
import { whatsappUrl } from "@/lib/whatsapp";
import { downloadBlob } from "@/lib/download";
import { draftEnquiryReply } from "@/lib/enquiry-reply.functions";

export const Route = createFileRoute("/admin/enquiries")({ component: Enquiries });

type Enquiry = Tables<"enquiries">;
type Filters = { search: string; status: string; packageId: string; date: string };
const ALL = "all";
const PAGE = 50;

function buildQuery(f: Filters) {
  let q = supabase.from("enquiries").select("*").order("created_at", { ascending: false }).order("id");
  const term = f.search.trim().replace(/[%,()]/g, "");
  if (term) q = q.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%,code.ilike.%${term}%`);
  if (f.status !== ALL) q = q.eq("status", f.status);
  if (f.packageId !== ALL) q = q.eq("package_id", f.packageId);
  if (f.date) q = q.eq("travel_date", f.date);
  return q;
}

const statusLabel = (v: string) => ENQUIRY_STATUSES.find((s) => s.value === v)?.label ?? v;
const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function Enquiries() {
  const qc = useQueryClient();
  const [filters, setFilters] = useState<Filters>({ search: "", status: ALL, packageId: ALL, date: "" });
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<Enquiry | null>(null);
  const [exporting, setExporting] = useState(false);

  const packages = useQuery({
    queryKey: ["admin", "package-options"],
    queryFn: async () => {
      const { data, error } = await supabase.from("packages").select("id, title").order("title");
      if (error) throw new Error(error.message);
      return data;
    },
  });

  const list = useQuery({
    queryKey: ["admin", "enquiries", filters, limit],
    queryFn: async () => {
      const { data, error } = await buildQuery(filters).range(0, limit - 1);
      if (error) throw new Error(error.message);
      return data;
    },
  });

  const save = useMutation({
    mutationFn: async (e: Enquiry) => {
      const { error } = await supabase.from("enquiries").update({ status: e.status, notes: e.notes, reply_draft: e.reply_draft, updated_at: new Date().toISOString() }).eq("id", e.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Enquiry updated");
      setOpen(null);
      void qc.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const draftFn = useServerFn(draftEnquiryReply);
  const draft = useMutation({
    mutationFn: async (enquiryId: string) => ({ enquiryId, result: await draftFn({ data: { enquiryId } }) }),
    onSuccess: ({ enquiryId, result }) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen((cur) => (cur && cur.id === enquiryId ? { ...cur, reply_draft: result.draft } : cur));
      toast.success("Draft ready — check it before sending");
      void qc.invalidateQueries({ queryKey: ["admin", "enquiries"] });
    },
    onError: () => toast.error("The draft could not be created. Please try again."),
  });

  async function exportCsv() {
    setExporting(true);
    try {
      const rows: Enquiry[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await buildQuery(filters).range(from, from + 999);
        if (error) throw new Error(error.message);
        rows.push(...data);
        if (data.length < 1000) break;
      }
      const head = ["Enquiry ID", "Received", "Name", "Phone", "Email", "Package", "Travel date", "Adults", "Children", "Rooms", "Requirements", "Source", "Status", "Notes"];
      const body = rows.map((r) => [r.code, r.created_at, r.full_name, r.phone, r.email, r.package_title, r.travel_date, r.adults, r.children, r.rooms, r.requirements, r.source, statusLabel(r.status), r.notes].map(csvCell).join(","));
      downloadBlob(new Blob(["\ufeff" + [head.map(csvCell).join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8" }), `sarogya-enquiries-${new Date().toISOString().slice(0, 10)}.csv`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }

  const set = (patch: Partial<Filters>) => {
    setLimit(PAGE);
    setFilters((f) => ({ ...f, ...patch }));
  };

  return (
    <div>
      <PageTitle title="Enquiries" description="Every enquiry from the website, newest first.">
        <Button variant="outline" onClick={() => void exportCsv()} disabled={exporting}><Download /> {exporting ? "Exporting…" : "Export CSV"}</Button>
      </PageTitle>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input placeholder="Search name, phone or ID" value={filters.search} onChange={(e) => set({ search: e.target.value })} aria-label="Search" />
        <Select value={filters.status} onValueChange={(v) => set({ status: v })}>
          <SelectTrigger aria-label="Status" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {ENQUIRY_STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.packageId} onValueChange={(v) => set({ packageId: v })}>
          <SelectTrigger aria-label="Package" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All packages</SelectItem>
            {(packages.data ?? []).map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input type="date" value={filters.date} onChange={(e) => set({ date: e.target.value })} aria-label="Travel date" />
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead><TableHead>Name</TableHead><TableHead>Phone</TableHead><TableHead>Package</TableHead><TableHead>Travel date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading ? (
              <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">Loading…</TableCell></TableRow>
            ) : list.error ? (
              <TableRow><TableCell colSpan={7} className="py-8 text-center text-destructive">{list.error.message}</TableCell></TableRow>
            ) : !list.data?.length ? (
              <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No enquiries match.</TableCell></TableRow>
            ) : (
              list.data.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-mono text-xs">{e.code}<br /><span className="text-muted-foreground">{formatDate(e.created_at)}</span></TableCell>
                  <TableCell className="font-medium">{e.full_name}</TableCell>
                  <TableCell>{e.phone}</TableCell>
                  <TableCell>{e.package_title}</TableCell>
                  <TableCell>{formatDate(e.travel_date) || "Flexible"}</TableCell>
                  <TableCell><span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">{statusLabel(e.status)}</span></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon" aria-label="Open WhatsApp chat">
                        <a href={whatsappUrl(e.phone, `Hello ${e.full_name}, this is Sarogya Travels regarding your enquiry ${e.code}.`)} target="_blank" rel="noopener noreferrer"><MessageCircle /></a>
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setOpen(e)}>Open</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {list.data && list.data.length >= limit ? (
        <Button variant="outline" className="mt-4" onClick={() => setLimit((l) => l + PAGE)}>Load more</Button>
      ) : null}

      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Enquiry {open?.code}</DialogTitle>
            <DialogDescription>Received {formatDate(open?.created_at)}</DialogDescription>
          </DialogHeader>
          {open ? (
            <div className="grid gap-4">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {(
                  [
                    ["Name", open.full_name], ["Phone", open.phone], ["Email", open.email || "—"], ["Package", open.package_title || "—"],
                    ["Travel date", formatDate(open.travel_date) || "Flexible"], ["Travellers", `${open.adults} adults, ${open.children} children`],
                    ["Rooms", String(open.rooms)], ["Source", open.source || "—"],
                  ] as [string, string][]
                ).map(([k, v]) => (
                  <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="break-words font-medium">{v}</dd></div>
                ))}
              </dl>
              {open.requirements ? <p className="rounded-lg bg-secondary p-3 text-sm">{open.requirements}</p> : null}
              <div>
                <Label htmlFor="e-status">Status</Label>
                <Select value={open.status} onValueChange={(v) => setOpen({ ...open, status: v })}>
                  <SelectTrigger id="e-status" className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ENQUIRY_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="rounded-xl border p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <Label htmlFor="e-reply">Reply to customer</Label>
                  <Button type="button" variant="outline" size="sm" disabled={draft.isPending} onClick={() => draft.mutate(open.id)}>
                    <Sparkles /> {draft.isPending ? "Drafting…" : open.reply_draft ? "Redraft with AI" : "Draft with AI"}
                  </Button>
                </div>
                <Textarea id="e-reply" rows={8} value={open.reply_draft} onChange={(ev) => setOpen({ ...open, reply_draft: ev.target.value })} placeholder="Write a reply, or let AI draft one from this enquiry's details." className="mt-2" />
                <p className="mt-2 text-xs text-muted-foreground">AI drafts use only this enquiry and the package details saved here. Read the draft before sending — nothing is sent automatically.</p>
                {open.reply_draft.trim() ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button asChild size="sm">
                      <a href={whatsappUrl(open.phone, open.reply_draft)} target="_blank" rel="noopener noreferrer"><MessageCircle /> Send on WhatsApp</a>
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => void navigator.clipboard.writeText(open.reply_draft).then(() => toast.success("Reply copied"), () => toast.error("Could not copy. Select the text and copy it."))}>
                      <Copy /> Copy
                    </Button>
                  </div>
                ) : null}
              </div>
              <div>
                <Label htmlFor="e-notes">Internal notes</Label>
                <Textarea id="e-notes" rows={4} value={open.notes} onChange={(ev) => setOpen({ ...open, notes: ev.target.value })} className="mt-1.5" />
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(null)}>Close</Button>
            <Button disabled={save.isPending} onClick={() => open && save.mutate(open)}>{save.isPending ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

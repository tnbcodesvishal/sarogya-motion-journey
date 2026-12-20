import { useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminDb, uploadMedia } from "@/lib/admin-db";
import { linesToList } from "@/lib/itinerary-text";

export type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "bool" | "select" | "list" | "image" | "video" | "date";
  options?: { value: string; label: string }[];
  help?: string;
  wide?: boolean;
};
export type Row = Record<string, unknown> & { id: string };
export type Column = { key: string; label: string; render?: (row: Row) => ReactNode };
type Values = Record<string, unknown>;

const NONE = "__none";

function MediaInput({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="mt-1.5 space-y-2">
      <div className="flex gap-2">
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Upload a file or paste a link" />
        <input
          ref={input}
          type="file"
          hidden
          accept={field.type === "video" ? "video/*" : "image/*"}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setBusy(true);
            try {
              onChange(await uploadMedia(file));
              toast.success("Uploaded");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Upload failed");
            } finally {
              setBusy(false);
            }
          }}
        />
        <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>
          <Upload /> {busy ? "Uploading…" : "Upload"}
        </Button>
      </div>
      {value && field.type === "image" ? <img src={value} alt="" className="h-24 rounded-lg border object-cover" /> : null}
    </div>
  );
}

export function FieldsForm({ fields, values, onChange }: { fields: Field[]; values: Values; onChange: (key: string, value: unknown) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const id = `f-${f.key}`;
        const v = values[f.key];
        const str = v == null ? "" : Array.isArray(v) ? v.join("\n") : String(v);
        const wide = f.wide ?? ["textarea", "list", "image", "video"].includes(f.type);
        return (
          <div key={f.key} className={wide ? "sm:col-span-2" : ""}>
            {f.type === "bool" ? (
              <div className="flex items-center gap-3 pt-6">
                <Switch id={id} checked={Boolean(v)} onCheckedChange={(c) => onChange(f.key, c)} />
                <Label htmlFor={id}>{f.label}</Label>
              </div>
            ) : (
              <>
                <Label htmlFor={id}>{f.label}</Label>
                {f.type === "textarea" || f.type === "list" ? (
                  <Textarea id={id} rows={f.type === "list" ? 5 : 4} value={str} onChange={(e) => onChange(f.key, e.target.value)} className="mt-1.5" />
                ) : f.type === "select" ? (
                  <Select value={str || NONE} onValueChange={(nv) => onChange(f.key, nv === NONE ? null : nv)}>
                    <SelectTrigger id={id} className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(f.options ?? []).map((o) => (
                        <SelectItem key={o.value || NONE} value={o.value || NONE}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : f.type === "image" || f.type === "video" ? (
                  <MediaInput field={f} value={str} onChange={(nv) => onChange(f.key, nv)} />
                ) : (
                  <Input
                    id={id}
                    type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                    value={str}
                    onChange={(e) => onChange(f.key, f.type === "number" ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value)}
                    className="mt-1.5"
                  />
                )}
              </>
            )}
            {f.help ? <p className="mt-1 text-xs text-muted-foreground">{f.help}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

/** Turns edited form values into what the table stores: lists from lines, empty dates as none. */
export function toPayload(fields: Field[], values: Values): Values {
  const out: Values = {};
  for (const f of fields) {
    const v = values[f.key];
    if (f.type === "list") out[f.key] = typeof v === "string" ? linesToList(v) : (v ?? []);
    else if (f.type === "date") out[f.key] = v || null;
    else if (f.type === "bool") out[f.key] = Boolean(v);
    else if (f.type === "number" || f.type === "select") out[f.key] = v ?? null;
    else out[f.key] = v ?? "";
  }
  return out;
}

export function PageTitle({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-extrabold text-primary">{title}</h1>
        {description ? <p className="mt-1 text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function CrudPage({
  table,
  title,
  description,
  fields,
  columns,
  order,
  defaults,
  rowActions,
  prepare,
}: {
  table: string;
  title: string;
  description?: string;
  fields: Field[];
  columns: Column[];
  order: { column: string; ascending: boolean };
  defaults: Values;
  rowActions?: (row: Row) => ReactNode;
  prepare?: (payload: Values) => Values;
}) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<{ id: string | null; values: Values } | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);

  const list = useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const { data, error } = await adminDb.from(table).select("*").order(order.column, { ascending: order.ascending }).limit(500);
      if (error) throw new Error(error.message);
      return (data ?? []) as Row[];
    },
  });

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["admin"] });
    void qc.invalidateQueries({ queryKey: ["site"] });
    void qc.invalidateQueries({ queryKey: ["package"] });
  };

  const save = useMutation({
    mutationFn: async (e: { id: string | null; values: Values }) => {
      let payload = toPayload(fields, e.values);
      if (prepare) payload = prepare(payload);
      const res = e.id ? await adminDb.from(table).update(payload).eq("id", e.id) : await adminDb.from(table).insert(payload);
      if (res.error) throw new Error(res.error.message);
    },
    onSuccess: () => {
      toast.success("Saved");
      setEditing(null);
      refresh();
    },
    onError: (err) => toast.error(err.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await adminDb.from(table).delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Deleted");
      setDeleting(null);
      refresh();
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div>
      <PageTitle title={title} {...(description ? { description } : {})}>
        <Button onClick={() => setEditing({ id: null, values: { ...defaults } })} className="bg-coral text-coral-foreground hover:bg-coral/90">
          <Plus /> Add new
        </Button>
      </PageTitle>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.key}>{c.label}</TableHead>
              ))}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading ? (
              <TableRow><TableCell colSpan={columns.length + 1} className="py-8 text-center text-muted-foreground">Loading…</TableCell></TableRow>
            ) : list.error ? (
              <TableRow><TableCell colSpan={columns.length + 1} className="py-8 text-center text-destructive">Could not load: {list.error.message}</TableCell></TableRow>
            ) : !list.data?.length ? (
              <TableRow><TableCell colSpan={columns.length + 1} className="py-8 text-center text-muted-foreground">Nothing here yet.</TableCell></TableRow>
            ) : (
              list.data.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((c) => (
                    <TableCell key={c.key}>{c.render ? c.render(row) : String(row[c.key] ?? "")}</TableCell>
                  ))}
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {rowActions?.(row)}
                      <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => setEditing({ id: row.id, values: { ...row } })}><Pencil /></Button>
                      <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setDeleting(row)}><Trash2 className="text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit" : "Add"} — {title}</DialogTitle>
            <DialogDescription>Changes appear on the website after saving.</DialogDescription>
          </DialogHeader>
          {editing ? (
            <FieldsForm fields={fields} values={editing.values} onChange={(k, v) => setEditing((e) => (e ? { ...e, values: { ...e.values, [k]: v } } : e))} />
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button disabled={save.isPending} onClick={() => editing && save.mutate(editing)}>{save.isPending ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this item?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleting && remove.mutate(deleting.id)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export const yesNo = (v: unknown) => <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${v ? "bg-secondary text-primary" : "bg-muted text-muted-foreground"}`}>{v ? "Yes" : "No"}</span>;

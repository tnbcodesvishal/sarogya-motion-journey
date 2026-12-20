import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { SITE_NAME } from "@/lib/site-config";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: `Reset password | ${SITE_NAME}` }, { name: "robots", content: "noindex, nofollow" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated");
    void navigate({ to: "/admin" });
  }

  return (
    <div className="grid min-h-screen place-items-center bg-navy-deep px-4">
      <div className="w-full max-w-sm rounded-2xl bg-card p-6">
        <h1 className="text-2xl font-extrabold text-primary">Set a new password</h1>
        {ready ? (
          <form onSubmit={onSubmit} className="mt-5 grid gap-4">
            <div>
              <Label htmlFor="np">New password</Label>
              <Input id="np" name="password" type="password" minLength={8} autoComplete="new-password" required className="mt-1.5" />
            </div>
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Update password"}</Button>
          </form>
        ) : (
          <p className="mt-3 text-muted-foreground">Open this page from the reset link in your email to choose a new password.</p>
        )}
      </div>
    </div>
  );
}

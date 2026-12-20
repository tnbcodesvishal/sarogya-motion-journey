import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import { CalendarDays, FileText, HelpCircle, Image, Inbox, LayoutDashboard, LogOut, MapPin, Package, Settings, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LOGO_URL, SITE_NAME } from "@/lib/site-config";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: `Admin | ${SITE_NAME}` }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Dashboard", Icon: LayoutDashboard, exact: true },
  { to: "/admin/enquiries", label: "Enquiries", Icon: Inbox },
  { to: "/admin/packages", label: "Packages", Icon: Package },
  { to: "/admin/departures", label: "Departures", Icon: CalendarDays },
  { to: "/admin/destinations", label: "Destinations", Icon: MapPin },
  { to: "/admin/gallery", label: "Gallery", Icon: Image },
  { to: "/admin/reviews", label: "Reviews", Icon: Star },
  { to: "/admin/faqs", label: "FAQs", Icon: HelpCircle },
  { to: "/admin/itinerary", label: "Itinerary PDF", Icon: FileText },
  { to: "/admin/settings", label: "Settings", Icon: Settings },
] as const;

type Access = "loading" | "signedOut" | "noAccess" | "admin";

function GoogleButton() {
  return (
    <button
      type="button"
      onClick={async () => {
        const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/admin` });
        if (result.error) toast.error("Google sign-in did not complete. Please try again.");
      }}
      className="flex h-10 w-full items-center justify-center gap-[10px] rounded-md border border-[#747775] bg-[#FFFFFF] px-3 text-[14px] font-medium leading-5 text-[#1F1F1F] transition-colors hover:bg-[#F2F2F2]"
    >
      <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
      Continue with Google
    </button>
  );
}

function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    setBusy(true);
    setNotice("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setNotice("If that email has an account, a reset link is on its way.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
        if (error) throw error;
        if (!data.session) setNotice("Check your email and open the confirmation link, then sign in here.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-navy-deep px-4 py-10">
      <div className="w-full max-w-sm">
        <img src={LOGO_URL} alt={SITE_NAME} className="mx-auto h-12 w-auto" />
        <div className="mt-8 rounded-2xl bg-card p-6 shadow-card">
          <h1 className="text-2xl font-extrabold text-primary">{mode === "signup" ? "Create admin account" : mode === "forgot" ? "Reset password" : "Admin sign in"}</h1>
          <form onSubmit={onSubmit} className="mt-5 grid gap-4">
            <div>
              <Label htmlFor="a-email">Email</Label>
              <Input id="a-email" name="email" type="email" autoComplete="email" required className="mt-1.5" />
            </div>
            {mode !== "forgot" ? (
              <div>
                <Label htmlFor="a-pass">Password</Label>
                <Input id="a-pass" name="password" type="password" minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} required className="mt-1.5" />
              </div>
            ) : null}
            {notice ? <p className="rounded-lg bg-secondary p-3 text-sm text-primary">{notice}</p> : null}
            <Button type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}</Button>
          </form>
          {mode !== "forgot" ? (
            <>
              <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
              <GoogleButton />
            </>
          ) : null}
          <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
            <button type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => { setNotice(""); setMode(mode === "signin" ? "signup" : "signin"); }}>
              {mode === "signin" ? "Create an account" : "Back to sign in"}
            </button>
            {mode === "signin" ? (
              <button type="button" className="text-muted-foreground underline-offset-4 hover:underline" onClick={() => { setNotice(""); setMode("forgot"); }}>Forgot password?</button>
            ) : null}
          </div>
        </div>
        <p className="mt-6 text-center text-sm text-primary-foreground/70"><Link to="/" className="hover:text-coral">← Back to website</Link></p>
      </div>
    </div>
  );
}

function AdminLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [access, setAccess] = useState<Access>("loading");
  const userId = session?.user.id;

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) setAccess("signedOut");
    });
    void supabase.auth.getSession().then(({ data: s }) => {
      setSession(s.session);
      if (!s.session) setAccess("signedOut");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    setAccess("loading");
    void supabase.rpc("has_role", { _user_id: userId, _role: "admin" }).then(({ data, error }) => {
      if (live) setAccess(!error && data ? "admin" : "noAccess");
    });
    return () => {
      live = false;
    };
  }, [userId]);

  if (access === "loading") return <div className="grid min-h-screen place-items-center bg-navy-deep text-primary-foreground">Loading…</div>;
  if (access === "signedOut") return <AuthScreen />;
  if (access === "noAccess") {
    return (
      <div className="grid min-h-screen place-items-center bg-navy-deep px-4">
        <div className="max-w-md rounded-2xl bg-card p-8 text-center">
          <h1 className="text-2xl font-extrabold text-primary">No admin access</h1>
          <p className="mt-2 text-muted-foreground">{session?.user.email} is signed in but is not an admin of this website. Ask an existing admin to give this account access.</p>
          <Button className="mt-6" onClick={() => void supabase.auth.signOut()}>Sign out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-3 p-4">
          <Link to="/"><img src={LOGO_URL} alt={SITE_NAME} className="h-9 w-auto" /></Link>
          <Button variant="ghost" size="icon" aria-label="Sign out" className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:hidden" onClick={() => void supabase.auth.signOut()}><LogOut /></Button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible" aria-label="Admin">
          {NAV.map(({ to, label, Icon, ...rest }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: "exact" in rest }}
              className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground" }}
            >
              <Icon className="size-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-sidebar-border p-4 lg:block">
          <p className="truncate text-xs text-sidebar-foreground/60">{session?.user.email}</p>
          <Button variant="ghost" size="sm" className="mt-2 w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" onClick={() => void supabase.auth.signOut()}><LogOut /> Sign out</Button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Stack: TanStack Start + Lovable Cloud (not Next.js/Vercel, which the original brief named). Why: it is the only web stack this project can build and host.
- Public pages read all content through `siteQuery` / `packageQuery` (`src/lib/queries.ts`), backed by server functions using a signed-out client. Why: RLS decides what visitors see, and prices/dates are never hardcoded.
- `site_settings` is admin-only in the database; `loadSiteContent` reads a fixed list of display columns with the server admin client. Add a column to that list only when visitors should see it. Why: the record also holds tracking IDs and payment settings.
- Admin screens (`src/routes/admin.*.tsx`) are client-only and talk to the database as the signed-in user; access is enforced by RLS with `has_role(..., 'admin')`. Why: the route guard alone protects nothing.
- Enquiries are written only by the `submitEnquiry` server function. Why: visitors must never get read or write access to the enquiries table.
- Uploaded media lives in the private `media` bucket and is served by `/api/public/media/$`. Why: the workspace blocks public buckets.
- Decorative 3D uses three.js with React Three Fiber, lazy-loaded through `Motion3D` (browser only, paused off-screen, skipped for reduced motion). Before changing it, read the `3d-game` skill when it is in your skill list. Why: flicker, freezes and lag in a three.js scene have causes that the obvious fix misses.
- AI features call the Lovable AI Gateway through `@lovable.dev/ai-gateway` in admin-only server functions (`requireSupabaseAuth` + `has_role`), and the prompt is built from database facts by a pure, tested builder (`src/lib/reply-brief.ts`). Why: AI text must never state a price or date the admin area does not hold, and AI usage must not be reachable by visitors.

drop policy "Public can read visible rows" on public.site_settings;
drop policy "Signed-in read visible rows, admins read all" on public.site_settings;
create policy "Admins can read" on public.site_settings for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
revoke select on public.site_settings from anon;
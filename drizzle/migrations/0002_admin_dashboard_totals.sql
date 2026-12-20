create function public.enquiry_package_counts()
returns table (package_title text, total bigint)
language sql stable security invoker set search_path = public as $$
  select coalesce(nullif(e.package_title, ''), 'Customised trip') as package_title, count(*) as total
  from public.enquiries e group by 1 order by 2 desc limit 8
$$;
create function public.verified_revenue()
returns bigint language sql stable security invoker set search_path = public as $$
  select coalesce(sum(amount), 0)::bigint from public.payments where status = 'verified'
$$;
revoke execute on function public.enquiry_package_counts() from public, anon;
revoke execute on function public.verified_revenue() from public, anon;
grant execute on function public.enquiry_package_counts() to authenticated, service_role;
grant execute on function public.verified_revenue() to authenticated, service_role;
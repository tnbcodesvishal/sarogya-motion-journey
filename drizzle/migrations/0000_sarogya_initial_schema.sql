-- Roles
create type public.app_role as enum ('admin');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles, admins read all" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- First account to sign up becomes the admin
create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.assign_first_admin() from public, anon, authenticated;
create trigger on_auth_user_created_assign_admin after insert on auth.users
  for each row execute function public.assign_first_admin();

-- Settings (single row)
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null default '',
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  support_hours text not null default '',
  instagram_url text not null default '',
  facebook_url text not null default '',
  youtube_url text not null default '',
  site_url text not null default '',
  hero_headline text not null default '',
  hero_subheading text not null default '',
  hero_image_url text not null default '',
  hero_video_url text not null default '',
  promo_banner text not null default '',
  privacy_policy text not null default '',
  terms_conditions text not null default '',
  refund_policy text not null default '',
  ga4_id text not null default '',
  gtm_id text not null default '',
  meta_pixel_id text not null default '',
  google_ads_id text not null default '',
  upi_id text not null default '',
  payments_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  region text not null default '',
  tagline text not null default '',
  description text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  is_featured boolean not null default true,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  meta_title text not null default '',
  meta_description text not null default '',
  created_at timestamptz not null default now()
);

create table public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  destination_id uuid references public.destinations(id) on delete set null,
  category text not null default 'group' check (category in ('group','private','pilgrimage')),
  summary text not null default '',
  overview text not null default '',
  duration_nights integer not null default 0,
  duration_days integer not null default 0,
  starting_price integer,
  price_note text not null default '',
  advance_amount integer,
  payment_terms text not null default '',
  departure_city text not null default '',
  pickup_point text not null default '',
  transportation text not null default '',
  accommodation text not null default '',
  difficulty text not null default '',
  highlights text[] not null default '{}',
  inclusions text[] not null default '{}',
  exclusions text[] not null default '{}',
  important_info text[] not null default '{}',
  cancellation_policy text not null default '',
  cover_image_url text not null default '',
  cover_image_alt text not null default '',
  is_published boolean not null default false,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  meta_title text not null default '',
  meta_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index packages_destination_id_idx on public.packages (destination_id);

create table public.package_itinerary_days (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages(id) on delete cascade,
  day_number integer not null,
  title text not null default '',
  details text[] not null default '{}'
);
create index package_itinerary_days_package_idx on public.package_itinerary_days (package_id, day_number);

create table public.departures (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages(id) on delete cascade,
  departure_date date not null,
  price integer,
  peak_surcharge integer not null default 0,
  total_seats integer,
  seats_available integer,
  status text not null default 'closed' check (status in ('open','closed','sold_out')),
  note text not null default '',
  created_at timestamptz not null default now()
);
create index departures_package_idx on public.departures (package_id, departure_date);
create index departures_date_idx on public.departures (departure_date);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  package_id uuid references public.packages(id) on delete cascade,
  question text not null,
  answer text not null,
  sort_order integer not null default 0
);
create index faqs_package_idx on public.faqs (package_id);

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_url text not null default '',
  video_url text not null default '',
  caption text not null default '',
  alt text not null default '',
  kind text not null default 'trip' check (kind in ('trip','destination','customer')),
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null default '',
  trip text not null default '',
  content text not null default '',
  rating integer check (rating between 1 and 5),
  photo_url text not null default '',
  video_url text not null default '',
  has_permission boolean not null default false,
  is_approved boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('SGY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  full_name text not null,
  phone text not null,
  email text not null default '',
  package_id uuid references public.packages(id) on delete set null,
  package_title text not null default '',
  travel_date date,
  adults integer not null default 1,
  children integer not null default 0,
  rooms integer not null default 1,
  requirements text not null default '',
  source text not null default '',
  page_url text not null default '',
  status text not null default 'new' check (status in ('new','contacted','follow_up','interested','confirmed','lost')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_status_idx on public.enquiries (status);
create index enquiries_package_idx on public.enquiries (package_id);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.enquiries(id) on delete set null,
  package_id uuid references public.packages(id) on delete set null,
  departure_id uuid references public.departures(id) on delete set null,
  customer_name text not null,
  phone text not null default '',
  travellers integer not null default 1,
  total_amount integer not null default 0,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);
create index bookings_enquiry_idx on public.bookings (enquiry_id);
create index bookings_package_idx on public.bookings (package_id);
create index bookings_departure_idx on public.bookings (departure_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  amount integer not null,
  kind text not null default 'advance' check (kind in ('advance','full','balance')),
  gateway text not null default '',
  gateway_order_id text not null default '',
  gateway_payment_id text not null default '',
  status text not null default 'created' check (status in ('created','verified','failed','refunded')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index payments_booking_idx on public.payments (booking_id);

create table public.pdf_itineraries (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.enquiries(id) on delete set null,
  package_id uuid references public.packages(id) on delete set null,
  customer_name text not null default '',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index pdf_itineraries_enquiry_idx on public.pdf_itineraries (enquiry_id);
create index pdf_itineraries_package_idx on public.pdf_itineraries (package_id);

-- Grants
grant select on public.site_settings, public.destinations, public.packages, public.package_itinerary_days,
  public.departures, public.faqs, public.gallery_items, public.testimonials to anon;
grant select, insert, update, delete on public.site_settings, public.destinations, public.packages,
  public.package_itinerary_days, public.departures, public.faqs, public.gallery_items, public.testimonials,
  public.enquiries, public.bookings, public.pdf_itineraries to authenticated;
grant select on public.payments to authenticated;
grant all on public.site_settings, public.destinations, public.packages, public.package_itinerary_days,
  public.departures, public.faqs, public.gallery_items, public.testimonials, public.enquiries,
  public.bookings, public.payments, public.pdf_itineraries to service_role;

-- Policies
do $$
declare
  t text;
  cond text;
  pub jsonb := '{"site_settings":"true","destinations":"is_published","packages":"is_published","package_itinerary_days":"true","departures":"status <> ''closed''","faqs":"true","gallery_items":"is_published","testimonials":"is_approved"}';
  adm text := '(select public.has_role((select auth.uid()), ''admin''))';
begin
  foreach t in array array['site_settings','destinations','packages','package_itinerary_days','departures','faqs','gallery_items','testimonials','enquiries','bookings','pdf_itineraries','payments'] loop
    execute format('alter table public.%I enable row level security', t);
    cond := pub ->> t;
    if cond is not null then
      execute format('create policy "Public can read visible rows" on public.%I for select to anon using (%s)', t, cond);
      execute format('create policy "Signed-in read visible rows, admins read all" on public.%I for select to authenticated using ((%s) or %s)', t, cond, adm);
    else
      execute format('create policy "Admins can read" on public.%I for select to authenticated using (%s)', t, adm);
    end if;
    if t <> 'payments' then
      execute format('create policy "Admins can insert" on public.%I for insert to authenticated with check (%s)', t, adm);
      execute format('create policy "Admins can update" on public.%I for update to authenticated using (%s) with check (%s)', t, adm, adm);
      execute format('create policy "Admins can delete" on public.%I for delete to authenticated using (%s)', t, adm);
    end if;
  end loop;
end $$;

-- Starting content
insert into public.site_settings (id, whatsapp_number, phone, instagram_url, site_url, hero_headline, hero_subheading, hero_image_url, privacy_policy, terms_conditions, refund_policy)
values (1, '918383920977', '+91 83839 20977', 'https://www.instagram.com/sarogyatravels/', 'https://sarogyatravels.in',
  'THE WORLD IS WAITING. LET’S GO.',
  'From spontaneous mountain escapes to unforgettable spiritual journeys, discover experiences worth remembering with Sarogya Travels.',
  '/__l5e/assets-v1/4c2642f1-f4ee-405a-b130-253fbcdefd14/hero.jpg',
  E'When you send an enquiry through this website we collect the details you enter: your name, phone number, optional email address, the trip you are interested in, your travel date, the number of travellers and rooms, and any additional requirements you write.\n\nWe use these details only to respond to your enquiry, share itineraries and availability, and manage your booking with Sarogya Travels. Enquiries are also opened in WhatsApp at your request so that our team can reply to you there.\n\nWe do not sell your personal information. To ask for your details to be corrected or removed, contact us using the details on the Contact page.',
  E'The complete terms and conditions for each trip are shared by the Sarogya Travels team together with your itinerary before you confirm a booking.\n\nPackage details, prices, departure dates and inclusions shown on this website can change and are confirmed by our team at the time of booking. Activities such as river rafting are subject to weather and operational conditions.',
  E'Cancellation and refund terms depend on the package and departure, and are shared in writing by the Sarogya Travels team before you pay any booking amount.\n\nPlease contact us for the terms that apply to your trip.');

insert into public.destinations (slug, name, region, tagline, description, image_url, image_alt, sort_order) values
('manali','Manali','Himachal Pradesh','Snow valleys, cedar forests and the Beas river','A classic Himalayan town on the Beas river, known for Hadimba Devi Temple, Old Manali, Vashisht, Solang Valley and the road through the Atal Tunnel to Sissu.','/__l5e/assets-v1/6813a90c-4f1f-49b0-a615-b6a9d8a51ebe/manali.jpg','Mountain river flowing through pine forest near Manali',1),
('kasol','Kasol','Himachal Pradesh','Riverside camps in the Parvati Valley','A small village on the Parvati river, loved for riverside camping, bonfire evenings, forest walks and its laid-back mountain culture.','/__l5e/assets-v1/c7d94e2b-9b78-41cc-a903-5e780a1e09df/kasol.jpg','Parvati river and riverside camps in Kasol',2),
('jibhi','Jibhi','Himachal Pradesh','Wooden cottages and quiet pine trails','A peaceful hamlet in the Banjar Valley with traditional wooden houses, waterfalls and forest trails, away from the busier hill stations.','/__l5e/assets-v1/fd426445-d500-45f3-a38f-c50aae5d2c3b/jibhi.jpg','Traditional wooden cottage among pine trees in Jibhi',3),
('tirthan-valley','Tirthan Valley','Himachal Pradesh','Clear rivers at the edge of a national park','A river valley beside the Great Himalayan National Park, known for clear streams, village stays and gentle hikes.','/__l5e/assets-v1/a9be3742-8776-4524-a135-77b60d11199c/tirthan.jpg','Clear river and footbridge in Tirthan Valley',4),
('spiti-valley','Spiti Valley','Himachal Pradesh','High-altitude desert and ancient monasteries','A cold mountain desert of stark landscapes, high villages and centuries-old monasteries such as Key and Tabo.','/__l5e/assets-v1/8395cd6f-0d8b-4b86-a427-c256429b8966/spiti.jpg','Monastery on a hill in Spiti Valley',5),
('kashmir','Kashmir','Jammu & Kashmir','Shikaras, meadows and snow peaks','From Dal Lake and its houseboats in Srinagar to the meadows of Gulmarg, Pahalgam and Sonamarg.','/__l5e/assets-v1/80ed4f52-276a-4740-b026-3f39394b6359/kashmir.jpg','Shikara boat on Dal Lake at sunrise',6),
('rishikesh','Rishikesh','Uttarakhand','Rafting, ghats and the Ganga','On the banks of the Ganga in the Himalayan foothills, known for river rafting, riverside camps, ashrams and evening aarti.','/__l5e/assets-v1/ab86f012-8756-4096-ad14-1d9a044a1c85/rishikesh.jpg','Rafting on the Ganga in Rishikesh',7),
('kedarnath','Kedarnath','Uttarakhand','A Himalayan pilgrimage to Lord Shiva','One of the most revered Shiva temples, reached by a mountain trek and set beneath snow peaks in the Garhwal Himalaya.','/__l5e/assets-v1/dcb1911e-85fc-4d1d-b2bc-3a354bf59d1a/kedarnath.jpg','Kedarnath Temple beneath snow peaks',8),
('badrinath','Badrinath','Uttarakhand','The sacred shrine of Lord Vishnu','A colourful temple town on the Alaknanda river and one of the four Char Dham shrines.','/__l5e/assets-v1/59eee6d7-5911-4b11-959d-05138effc153/badrinath.jpg','Badrinath Temple decorated with flowers',9),
('char-dham','Char Dham','Uttarakhand','Kedarnath, Badrinath, Gangotri and Yamunotri','The four sacred Himalayan shrines of Uttarakhand, travelled as one pilgrimage circuit.','/__l5e/assets-v1/faa5308c-1dc8-4617-98d3-7b09be6804c7/gangotri.jpg','Gangotri Temple in the Himalaya',10);

insert into public.packages (slug, title, destination_id, category, summary, overview, duration_nights, duration_days, starting_price, price_note, departure_city, pickup_point, transportation, accommodation, highlights, inclusions, important_info, cover_image_url, cover_image_alt, is_published, is_featured, sort_order) values
('manali-kasol-group-trip','Manali – Kasol Group Trip',(select id from public.destinations where slug='manali'),'group',
 'Six days from Delhi through Manali, Solang, Atal Tunnel, Sissu and a riverside camp in Kasol.',
 'A group trip from Delhi covering Manali sightseeing, Solang Valley, the Atal Tunnel and Sissu, followed by a camping night with a bonfire in Kasol, with a trip captain coordinating the group throughout.',
 5,6,null,'','Delhi','Akshardham Metro Station, Gate No. 2','Tempo Traveller','Two nights in a premium Manali hotel and one night camping in Kasol',
 array['Hadimba Devi Temple, Vashisht and Tibetan Monastery','Solang Valley, Atal Tunnel and Sissu','Kasol camping with bonfire','DJ night','Trip captain and group coordination'],
 array['Delhi to Manali/Kasol transportation','Two nights premium Manali hotel','One night Kasol camping','Breakfast and dinner as per package','DJ night','Bonfire','Local sightseeing as specified','Trip captain / group coordination'],
 array['Departure dates, price and booking amount are confirmed by our team at the time of enquiry.'],
 '/__l5e/assets-v1/6813a90c-4f1f-49b0-a615-b6a9d8a51ebe/manali.jpg','Mountain river near Manali',true,true,1),
('rishikesh-group-trip','Rishikesh Group Trip',(select id from public.destinations where slug='rishikesh'),'group',
 'Three days by the Ganga with river rafting, a DJ night and a bonfire.',
 'A short group getaway to Rishikesh with river rafting, a DJ night and a bonfire evening.',
 2,3,5000,'Standard ₹5,000 · Deluxe ₹5,600 per person','','','','',
 array['River rafting','DJ night','Bonfire'],
 array['River rafting, subject to weather and operational conditions','DJ night','One bonfire'],
 array['Monday departure at 05:30 AM.','Group size reference: 10 adults.','River rafting is subject to weather and operational conditions.','Price and departure date are confirmed by our team at the time of enquiry.'],
 '/__l5e/assets-v1/ab86f012-8756-4096-ad14-1d9a044a1c85/rishikesh.jpg','Rafting on the Ganga in Rishikesh',true,true,2),
('kedarnath-yatra','Kedarnath Yatra 2027',(select id from public.destinations where slug='kedarnath'),'pilgrimage',
 'A four-day pilgrimage to Kedarnath Temple in the Garhwal Himalaya.',
 'A dedicated pilgrimage to Kedarnath, one of the most revered shrines of Lord Shiva. The detailed day-wise plan, accommodation and transport are shared by our team on enquiry.',
 3,4,null,'','','','','',
 array['Darshan at Kedarnath Temple','Planned and coordinated by the Sarogya team'],
 '{}',
 array['The Kedarnath route involves a mountain trek at high altitude; a reasonable level of fitness is needed. Please consult your doctor if you have a medical condition.','Mountain weather changes quickly and the yatra is subject to weather, road and government advisories.','Dates, price, accommodation and transport are confirmed by our team at the time of enquiry.'],
 '/__l5e/assets-v1/dcb1911e-85fc-4d1d-b2bc-3a354bf59d1a/kedarnath.jpg','Kedarnath Temple beneath snow peaks',true,true,3),
('kedarnath-badrinath-yatra','Kedarnath + Badrinath Yatra',(select id from public.destinations where slug='badrinath'),'pilgrimage',
 'Six days covering the two great Himalayan shrines of Shiva and Vishnu.',
 'A pilgrimage combining Kedarnath and Badrinath. The detailed day-wise plan and pricing are shared by our team on enquiry.',
 5,6,null,'','','','','',
 array['Kedarnath Temple','Badrinath Temple'],
 '{}',
 array['The yatra is subject to weather, road and government advisories.','Dates, price, accommodation and transport are confirmed by our team at the time of enquiry.'],
 '/__l5e/assets-v1/59eee6d7-5911-4b11-959d-05138effc153/badrinath.jpg','Badrinath Temple decorated with flowers',true,false,4),
('char-dham-yatra','Char Dham Yatra',(select id from public.destinations where slug='char-dham'),'pilgrimage',
 'Twelve days through Yamunotri, Gangotri, Kedarnath and Badrinath.',
 'The complete Char Dham circuit of Uttarakhand — Kedarnath, Badrinath, Gangotri and Yamunotri — travelled together by Tempo Traveller. Route, permits, accommodation and pricing are shared by our team on enquiry.',
 11,12,null,'','','','16-seater Tempo Traveller','',
 array['Kedarnath','Badrinath','Gangotri','Yamunotri'],
 '{}',
 array['The yatra is subject to weather, road and government advisories.','Dates, price, accommodation, route and permits are confirmed by our team at the time of enquiry.'],
 '/__l5e/assets-v1/9345d1b1-956b-412f-9184-4469b798e412/kedarnath-valley.jpg','Pilgrims walking towards Kedarnath beneath snow peaks',true,true,5);

insert into public.package_itinerary_days (package_id, day_number, title, details)
select p.id, d.n, d.title, d.details from public.packages p,
(values
 (1,'Delhi departure',array['Departure from Delhi','Overnight journey']),
 (2,'Arrival in Manali',array['Hadimba Devi Temple','Vashisht','Tibetan Monastery','Local sightseeing','Hotel check-in']),
 (3,'Solang Valley and Atal Tunnel',array['Solang Valley','Atal Tunnel','Sissu','Return to Manali']),
 (4,'Manali to Kasol',array['Travel towards Kasol','Kasol exploration','Camping stay','Bonfire experience']),
 (5,'Kasol and return',array['Kasol experience','Direct return journey to Delhi']),
 (6,'Arrival in Delhi',array['Arrival in Delhi'])
) as d(n,title,details) where p.slug='manali-kasol-group-trip';

-- From the earlier campaign: kept closed (not shown publicly) until the team confirms it
insert into public.departures (package_id, departure_date, price, peak_surcharge, status, note)
select id, date '2026-12-25', 5999, 1000, 'closed', 'From the earlier December campaign. Confirm price and seats, then open.' from public.packages where slug='manali-kasol-group-trip';

insert into public.faqs (question, answer, sort_order) values
('How do I book a trip with Sarogya Travels?','Send an enquiry from any trip page or the contact page. Your details open in WhatsApp so our team can share the complete itinerary, availability and booking details with you directly.',1),
('What kinds of trips do you organise?','Group trips, private and customised tours, adventure and mountain trips, couple and family holidays, corporate and group travel, and spiritual journeys including Kedarnath, Badrinath and the Char Dham Yatra.',2),
('Can you plan a private or customised trip?','Yes. Tell us where you want to go, your dates and the number of travellers in the enquiry form and our team will plan it with you.',3),
('Are the prices and dates on the website final?','Prices, departure dates and available seats are confirmed by our team when you enquire, as they can change by season and departure.',4),
('Where do group trips from Delhi start?','The Manali – Kasol group trip starts from Akshardham Metro Station, Gate No. 2. Pickup details for other trips are shared with your itinerary.',5);

insert into public.gallery_items (image_url, caption, alt, kind, sort_order) values
('/__l5e/assets-v1/9345d1b1-956b-412f-9184-4469b798e412/kedarnath-valley.jpg','Kedarnath','Pilgrims walking towards Kedarnath beneath snow peaks','trip',1),
('/__l5e/assets-v1/6813a90c-4f1f-49b0-a615-b6a9d8a51ebe/manali.jpg','Manali','Mountain river flowing through pine forest near Manali','destination',2),
('/__l5e/assets-v1/59eee6d7-5911-4b11-959d-05138effc153/badrinath.jpg','Badrinath','Badrinath Temple decorated with flowers','destination',3),
('/__l5e/assets-v1/146d7af7-cf37-4e61-949e-c70eaf95adcd/kedarnath-temple.jpg','Kedarnath Temple','Kedarnath Temple decorated for the season','destination',4),
('/__l5e/assets-v1/faa5308c-1dc8-4617-98d3-7b09be6804c7/gangotri.jpg','Gangotri','Gangotri Temple in the Himalaya','destination',5),
('/__l5e/assets-v1/134b49c7-977b-47dd-9a02-b2b3cbb7e650/badrinath-town.jpg','Badrinath town','Colourful Badrinath town beside the river in snow','destination',6),
('/__l5e/assets-v1/40cf627b-47aa-4a55-a40c-8bcb87a5fa6d/yamunotri.jpg','Yamunotri','Yamunotri temple town on a green hillside','destination',7),
('/__l5e/assets-v1/dcb1911e-85fc-4d1d-b2bc-3a354bf59d1a/kedarnath.jpg','Kedarnath','Kedarnath Temple beneath snow peaks','destination',8);

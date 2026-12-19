create table profiles (id uuid primary key references auth.users on delete cascade, role text not null check(role in ('admin','staff')), created_at timestamptz default now());
create function hotel_role() returns text language sql stable security definer set search_path=public as $$ select role from profiles where id=auth.uid() $$;
create table hotel_settings (id boolean primary key default true check(id), name text not null default 'Amberwood Inn', tagline text not null default 'Where Every Stay Feels Like Home', timezone text not null default 'Asia/Kolkata', currency text not null default 'INR' check(currency ~ '^[A-Z]{3}$'), tax_bps integer not null default 0 check(tax_bps between 0 and 10000), address text, email text, phone text, whatsapp text, maps_url text, logo text, favicon text, check_in_time time, check_out_time time, social_links jsonb not null default '{}', branding jsonb not null default '{}', sections jsonb not null default '{}');
insert into hotel_settings default values;
create table hotel_private_settings(id boolean primary key default true check(id), notification_email text);
insert into hotel_private_settings default values;
create table media_assets(id uuid primary key default gen_random_uuid(), storage_path text unique, src text not null unique, alt text not null, category text not null, focal_x integer not null default 50 check(focal_x between 0 and 100), focal_y integer not null default 50 check(focal_y between 0 and 100), width integer not null check(width>0), height integer not null check(height>0), published boolean not null default false);
create table hero_slides(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table site_sections(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table dining_venues(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table experiences(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table testimonials(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table faqs(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table pages(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table gallery_items(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table amenities(id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, body text not null default '', media_id uuid references media_assets, published boolean not null default false, display_order integer not null default 0, seo_title text, seo_description text);
create table room_types (id uuid primary key default gen_random_uuid(), slug text unique not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), name text not null, description text not null, bed_type text not null, size_m2 numeric check(size_m2>0), capacity integer not null check(capacity between 1 and 30), inventory integer not null check(inventory between 0 and 1000), base_price integer not null check(base_price between 0 and 100000000), cover_id uuid references media_assets, published boolean not null default false, featured boolean not null default false, archived boolean not null default false);
create table room_images(room_id uuid references room_types not null, media_id uuid references media_assets not null, display_order integer not null default 0, primary key(room_id,media_id));
create table room_amenities(room_id uuid references room_types not null, amenity_id uuid references amenities not null, primary key(room_id,amenity_id));
create extension if not exists btree_gist with schema extensions;
set search_path=public,extensions;
create table room_pricing(id uuid primary key default gen_random_uuid(), room_id uuid not null references room_types, kind text not null check(kind in ('override','seasonal','weekend')), start_date date not null, end_date date not null check(end_date>start_date), price integer not null check(price between 0 and 100000000), exclude using gist(room_id with =, kind with =, daterange(start_date,end_date,'[)') with &&));
reset search_path;
create table availability_blocks(id uuid primary key default gen_random_uuid(), room_id uuid not null references room_types, start_date date not null, end_date date not null check(end_date>start_date and end_date-start_date<=366), quantity integer not null check(quantity between 1 and 1000), reason text not null);
create table reservations(id uuid primary key default gen_random_uuid(), reference text unique not null, room_id uuid not null references room_types, full_name text not null, email text not null, phone text not null, check_in date not null, check_out date not null check(check_out>check_in and check_out-check_in<=90), adults integer not null check(adults>0), children integer not null check(children>=0), room_count integer not null check(room_count between 1 and 20), nights integer generated always as (check_out-check_in) stored, price_breakdown jsonb not null, subtotal bigint not null, tax bigint not null, estimated_total bigint generated always as (subtotal+tax) stored, currency text not null, special_requests text not null default '', source text not null default 'website', status text not null default 'new' check(status in ('new','contacted','pending confirmation','confirmed','checked in','checked out','cancelled','rejected')), preferred_contact text not null check(preferred_contact in ('email','phone','whatsapp')), consent_at timestamptz not null default now(), idempotency_key uuid unique not null, request_hash text not null);
create index reservations_inventory on reservations(room_id,check_in,check_out) where status in ('confirmed','checked in','checked out');
create table reservation_notes(id uuid primary key default gen_random_uuid(), reservation_id uuid not null references reservations, author_id uuid references auth.users on delete set null default auth.uid(), body text not null);
create table reservation_status_history(id uuid primary key default gen_random_uuid(), reservation_id uuid not null references reservations, old_status text, new_status text not null, actor_id uuid references auth.users on delete set null);
create table contact_enquiries(id uuid primary key default gen_random_uuid(), full_name text not null, email text not null, message text not null, resolved boolean not null default false);
create table notification_logs(id uuid primary key default gen_random_uuid(), reservation_id uuid references reservations, contact_id uuid references contact_enquiries, kind text not null, status text not null check(status in ('failed','sent')), provider_id text);
create table audit_logs(id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users on delete set null, action text not null, target text not null);
create table enquiry_limits(key text primary key, hits integer not null, window_start timestamptz not null);
create function consume_enquiry_limit(p_key text) returns boolean language sql set search_path=public as $$
 insert into enquiry_limits values(p_key,1,now())
 on conflict(key) do update set hits=case when enquiry_limits.window_start < now()-interval '15 minutes' then 1 else least(enquiry_limits.hits+1,100000) end,
 window_start=case when enquiry_limits.window_start < now()-interval '15 minutes' then now() else enquiry_limits.window_start end
 returning hits<=8
$$;
revoke all on function consume_enquiry_limit(text) from public,anon,authenticated;
grant execute on function consume_enquiry_limit(text) to service_role;
create function stamp_hotel_row() returns trigger language plpgsql set search_path=public as $$ begin new.updated_at=now(); return new; end $$;
do $$ declare t text; begin
foreach t in array array['hotel_settings','hotel_private_settings','media_assets','room_types','room_images','room_amenities','room_pricing','availability_blocks','reservations','reservation_notes','reservation_status_history','contact_enquiries','notification_logs','audit_logs','hero_slides','site_sections','dining_venues','experiences','testimonials','faqs','pages','gallery_items','amenities'] loop
 execute format('alter table %I add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now()',t);
 execute format('alter table %I enable row level security',t);
 execute format('revoke insert,update,delete on %I from anon,authenticated',t);
 execute format('create trigger stamp before update on %I for each row execute function stamp_hotel_row()',t);
 execute format('create policy admin_read on %I for select to authenticated using (hotel_role() = ''admin'')',t);
end loop;
foreach t in array array['hotel_settings','hotel_private_settings','media_assets','room_types','room_images','room_amenities','room_pricing','hero_slides','site_sections','dining_venues','experiences','testimonials','faqs','pages','gallery_items','amenities'] loop
 execute format('grant insert,update,delete on %I to authenticated',t);
 execute format('create policy admin_write on %I for all to authenticated using (hotel_role() = ''admin'') with check (hotel_role() = ''admin'')',t);
end loop;
foreach t in array array['media_assets','hero_slides','site_sections','dining_venues','experiences','testimonials','faqs','pages','gallery_items','amenities'] loop
 execute format('create policy published_read on %I for select to anon,authenticated using (published)',t);
end loop;
foreach t in array array['reservations','reservation_notes','reservation_status_history','availability_blocks','contact_enquiries'] loop
 execute format('create policy staff_read on %I for select to authenticated using (hotel_role() = ''staff'')',t);
end loop;
end $$;
alter table profiles enable row level security;
alter table enquiry_limits enable row level security;
revoke all on enquiry_limits from anon,authenticated;
revoke insert,update,delete on profiles from anon,authenticated;
create policy own_profile on profiles for select to authenticated using(id=auth.uid() or hotel_role()='admin');
create policy public_settings on hotel_settings for select using(true);
create policy public_rooms on room_types for select using(published and not archived);
create policy public_room_images on room_images for select using(exists(select 1 from room_types where id=room_id and published and not archived) and exists(select 1 from media_assets where id=media_id and published));
create policy public_room_amenities on room_amenities for select using(exists(select 1 from room_types where id=room_id and published and not archived));
create policy staff_room_read on room_types for select to authenticated using(hotel_role()='staff');
grant insert on reservation_notes to authenticated;
create policy team_notes on reservation_notes for insert to authenticated with check(hotel_role() in ('admin','staff') and author_id=auth.uid());
grant update(resolved) on contact_enquiries to authenticated;
create policy team_contacts on contact_enquiries for update to authenticated using(hotel_role() in ('admin','staff')) with check(hotel_role() in ('admin','staff'));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('hotel-media','hotel-media',true,8388608,array['image/webp']);
create policy hotel_media_admin on storage.objects for all to authenticated using(bucket_id='hotel-media' and hotel_role()='admin') with check(bucket_id='hotel-media' and hotel_role()='admin');


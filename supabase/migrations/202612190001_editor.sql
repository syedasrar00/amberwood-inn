-- Keep existing records intact while enforcing editor rules on new writes.
alter table pages add constraint pages_web_slug check (
 slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug not in ('admin','auth','api')
) not valid;
alter table site_sections add constraint sections_web_slug check (
 slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug not in ('hero','search')
) not valid;
alter table hero_slides add constraint published_slide_photo check (not published or media_id is not null) not valid;
alter table gallery_items add constraint published_gallery_photo check (not published or media_id is not null) not valid;

create function valid_home_keys(keys jsonb) returns boolean language sql immutable strict
 set search_path=pg_catalog as $$
 select case when jsonb_typeof(keys)='array' then
 (select count(*)=count(distinct value) and
 coalesce(bool_and(jsonb_typeof(value)='string' and (value #>> '{}') ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),true)
 from jsonb_array_elements(keys)) else false end
$$;
alter table hotel_settings add constraint valid_home_layout check (
 jsonb_typeof(sections)='object'
 and coalesce(valid_home_keys(sections->'homeOrder'),true)
 and coalesce(valid_home_keys(sections->'homeHidden'),true)
 and coalesce((sections->'homeOrder') @> (sections->'homeHidden'),true)
 and coalesce(jsonb_typeof(sections->'dining')='boolean',true)
 and coalesce(jsonb_typeof(sections->'experiences')='boolean',true)
) not valid;

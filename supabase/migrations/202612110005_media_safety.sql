drop policy hotel_media_admin on storage.objects;
create policy hotel_media_read on storage.objects for select to authenticated using(bucket_id='hotel-media' and hotel_role()='admin');
create policy hotel_media_upload on storage.objects for insert to authenticated with check(bucket_id='hotel-media' and hotel_role()='admin');
create policy hotel_media_delete on storage.objects for delete to authenticated using(
 bucket_id='hotel-media' and hotel_role()='admin'
 and not exists(select 1 from public.media_assets where media_assets.storage_path=objects.name)
);


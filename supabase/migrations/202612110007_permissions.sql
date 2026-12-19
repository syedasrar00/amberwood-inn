alter table hotel_settings add column maps_embed text;
grant select on hotel_settings, room_types, media_assets, room_images, room_amenities, amenities, gallery_items, hero_slides, site_sections, dining_venues, experiences, testimonials, faqs, pages to anon;
grant select on profiles,hotel_settings,hotel_private_settings,room_types,media_assets,room_images,room_amenities,amenities,room_pricing,availability_blocks,reservations,reservation_notes,reservation_status_history,reservation_quote_history,contact_enquiries,notification_logs,audit_logs,gallery_items,hero_slides,site_sections,dining_venues,experiences,testimonials,faqs,pages to authenticated;
grant all on profiles,hotel_settings,hotel_private_settings,room_types,media_assets,room_images,room_amenities,amenities,room_pricing,availability_blocks,reservations,reservation_notes,reservation_status_history,reservation_quote_history,contact_enquiries,notification_logs,audit_logs,gallery_items,hero_slides,site_sections,dining_venues,experiences,testimonials,faqs,pages,enquiry_limits to service_role;
create function protect_hotel_brand_media() returns trigger language plpgsql set search_path=public as $$
begin
 if exists(select 1 from hotel_settings where logo=old.src or favicon=old.src) then raise exception 'Image is used by the hotel brand'; end if;
 return old;
end $$;
create trigger protect_brand_image before delete on media_assets for each row execute function protect_hotel_brand_media();


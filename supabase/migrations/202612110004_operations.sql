create function set_room_associations(p_room uuid,p_media uuid[],p_amenities uuid[]) returns void language plpgsql set search_path=public as $$
begin
 if coalesce(hotel_role(),'')<>'admin' then raise exception 'Access denied'; end if;
 perform 1 from room_types where id=p_room for update;
 if not found then raise exception 'Room missing'; end if;
 delete from room_images where room_id=p_room;
 insert into room_images(room_id,media_id,display_order) select p_room,id,rank::integer from unnest(p_media) with ordinality as u(id,rank);
 delete from room_amenities where room_id=p_room;
 insert into room_amenities(room_id,amenity_id) select p_room,id from unnest(p_amenities) as u(id);
end $$;
revoke all on function set_room_associations(uuid,uuid[],uuid[]) from public,anon;
grant execute on function set_room_associations(uuid,uuid[],uuid[]) to authenticated;

create function save_offline_booking(p_data jsonb,p_hash text) returns jsonb language plpgsql security definer set search_path=public as $$
declare record jsonb; rid uuid;
begin
 if coalesce(hotel_role(),'') not in ('admin','staff') then raise exception 'Access denied'; end if;
 record:=submit_hotel_enquiry(p_data,p_hash);
 rid:=(record->>'id')::uuid;
 if (record->>'created')::boolean then
  update reservations set source='offline',status='confirmed' where id=rid;
 elsif not exists(select 1 from reservations where id=rid and source='offline') then
  raise exception 'Invalid idempotency key';
 end if;
 return record;
end $$;
revoke all on function save_offline_booking(jsonb,text) from public,anon;
grant execute on function save_offline_booking(jsonb,text) to authenticated;

create function update_reservation_guest(p_id uuid,p_data jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
 if coalesce(hotel_role(),'') not in ('admin','staff') then raise exception 'Access denied'; end if;
 if length(trim(p_data->>'name')) not between 2 and 120 or length(p_data->>'email')>254 or p_data->>'email' not like '%_@_%._%' or p_data->>'phone' !~ '^\+?[0-9 ()-]{8,25}$' or length(p_data->>'requests')>2000 then raise exception 'Invalid guest details'; end if;
 update reservations set full_name=p_data->>'name',email=p_data->>'email',phone=p_data->>'phone',special_requests=p_data->>'requests',preferred_contact=p_data->>'preferred' where id=p_id;
 if not found then raise exception 'Booking missing'; end if;
end $$;
revoke all on function update_reservation_guest(uuid,jsonb) from public,anon;
grant execute on function update_reservation_guest(uuid,jsonb) to authenticated;


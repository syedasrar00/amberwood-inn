create function hotel_available(p_room uuid,p_day date,p_except uuid default null) returns integer language sql stable set search_path=public as $$
 select (inventory - coalesce((select sum(room_count) from reservations where room_id=p_room and status in ('confirmed','checked in','checked out') and check_in<=p_day and check_out>p_day and id is distinct from p_except),0) - coalesce((select sum(quantity) from availability_blocks where room_id=p_room and start_date<=p_day and end_date>p_day),0))::integer from room_types where id=p_room
$$;
revoke all on function hotel_available(uuid,date,uuid) from public,anon;
grant execute on function hotel_available(uuid,date,uuid) to authenticated,service_role;
create function guard_inventory() returns trigger language plpgsql security definer set search_path=public as $$
declare day date; room uuid; start_on date; end_on date; units integer; old_booking uuid;
begin
 if tg_table_name='reservations' then
  if new.status not in ('confirmed','checked in','checked out') then return new; end if;
  room:=new.room_id; start_on:=new.check_in; end_on:=new.check_out; units:=new.room_count; old_booking:=new.id;
 else
  room:=new.room_id; start_on:=new.start_date; end_on:=new.end_date; units:=new.quantity;
 end if;
 perform 1 from room_types where id=room for update;
 for day in select start_on+i from generate_series(0,end_on-start_on-1) i loop
  if hotel_available(room,day,old_booking)<units then raise exception 'Insufficient inventory'; end if;
 end loop;
 return new;
end $$;
create trigger reservation_inventory before insert or update of status,room_id,check_in,check_out,room_count on reservations for each row execute function guard_inventory();
create trigger block_inventory before insert on availability_blocks for each row execute function guard_inventory();
create function guard_inventory_reduction() returns trigger language plpgsql security definer set search_path=public as $$
declare day date; last_day date;
begin
 if new.inventory>=old.inventory then return new; end if;
 day:=(now() at time zone (select timezone from hotel_settings))::date;
 select greatest(day, (select max(check_out) from reservations where room_id=old.id and status in ('confirmed','checked in','checked out')), (select max(end_date) from availability_blocks where room_id=old.id)) into last_day;
 if exists(select 1 from generate_series(0,last_day-day-1) i where hotel_available(old.id,day+i)<old.inventory-new.inventory) then raise exception 'Inventory is already committed'; end if;
 return new;
end $$;
create trigger inventory_reduction before update of inventory on room_types for each row execute function guard_inventory_reduction();
create function transition_reservation(p_id uuid,p_status text) returns void language plpgsql security definer set search_path=public as $$
declare current_state text;
begin
 if coalesce(hotel_role(),'') not in ('admin','staff') then raise exception 'Access denied'; end if;
 select status into current_state from reservations where id=p_id for update;
 if current_state is null or p_status is null or not (case current_state
 when 'new' then p_status in ('contacted','pending confirmation','confirmed','rejected','cancelled')
 when 'contacted' then p_status in ('pending confirmation','confirmed','rejected','cancelled')
 when 'pending confirmation' then p_status in ('confirmed','rejected','cancelled')
 when 'confirmed' then p_status in ('checked in','cancelled')
 when 'checked in' then p_status='checked out'
 else false end) then raise exception 'Invalid transition'; end if;
 update reservations set status=p_status where id=p_id;
end $$;
revoke all on function transition_reservation(uuid,text) from public,anon;
grant execute on function transition_reservation(uuid,text) to authenticated;
create function record_reservation_status() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if tg_op='INSERT' or old.status is distinct from new.status then
  insert into reservation_status_history(reservation_id,old_status,new_status,actor_id) values(new.id,case when tg_op='UPDATE' then old.status end,new.status,auth.uid());
 end if;
 return new;
end $$;
create trigger reservation_history after insert or update of status on reservations for each row execute function record_reservation_status();
create function hotel_quote(p_room uuid,p_start date,p_end date,p_count integer,p_adults integer,p_children integer,p_except uuid default null) returns jsonb language plpgsql set search_path=public as $$
declare room room_types; settings hotel_settings; quote jsonb; subtotal bigint; tax_amount bigint; today date;
begin
 select * into settings from hotel_settings;
 today:=(now() at time zone settings.timezone)::date;
 if p_start<today or p_start>today+730 or p_end-p_start not between 1 and 90 or p_count not between 1 and 20 or p_adults<p_count or p_children<0 then raise exception 'Invalid stay details'; end if;
 select * into room from room_types where id=p_room and published and not archived;
 if not found or p_adults+p_children>room.capacity*p_count then raise exception 'Invalid guest capacity'; end if;
 if exists(select 1 from generate_series(0,p_end-p_start-1) i where hotel_available(p_room,p_start+i,p_except)<p_count) then raise exception 'Insufficient availability'; end if;
 select jsonb_agg(jsonb_build_object('date',night,'rate',rate) order by night),sum(rate::bigint*p_count)
 into quote,subtotal from (
 select p_start+i as night,coalesce((select price from room_pricing
 where room_id=p_room and start_date<=p_start+i and end_date>p_start+i
 and (kind<>'weekend' or extract(isodow from p_start+i) in (5,6))
 order by case kind when 'override' then 1 when 'seasonal' then 2 else 3 end limit 1),room.base_price) as rate
 from generate_series(0,p_end-p_start-1) i) prices;
 tax_amount:=(subtotal*settings.tax_bps+5000)/10000;
 return jsonb_build_object('nights',p_end-p_start,'rates',quote,'subtotal',subtotal,'tax',tax_amount,'total',subtotal+tax_amount,'currency',settings.currency,'room',room.name);
end $$;
revoke all on function hotel_quote(uuid,date,date,integer,integer,integer,uuid) from public,anon,authenticated;
grant execute on function hotel_quote(uuid,date,date,integer,integer,integer,uuid) to service_role;
create function submit_hotel_enquiry(p_data jsonb,p_hash text) returns jsonb language plpgsql set search_path=public as $$
declare saved reservations; quote jsonb; submission uuid; new_reference text;
begin
 submission:=(p_data->>'idempotency')::uuid;
 perform pg_advisory_xact_lock(hashtextextended(submission::text,0));
 select * into saved from reservations where idempotency_key=submission;
 if found then
  if saved.request_hash<>p_hash then raise exception 'Submission key already used'; end if;
  return jsonb_build_object('id',saved.id,'reference',saved.reference,'quote',saved.price_breakdown,'created',false);
 end if;
 perform 1 from room_types where id=(p_data->>'room')::uuid for update;
 quote:=hotel_quote((p_data->>'room')::uuid,(p_data->>'checkIn')::date,(p_data->>'checkOut')::date,(p_data->>'rooms')::integer,(p_data->>'adults')::integer,(p_data->>'children')::integer);
 loop
  new_reference:='AMB-' || to_char(now() at time zone (select timezone from hotel_settings),'YYYY') || '-' || upper(left(replace(gen_random_uuid()::text,'-',''),6));
  insert into reservations(reference,room_id,full_name,email,phone,check_in,check_out,adults,children,room_count,price_breakdown,subtotal,tax,currency,special_requests,preferred_contact,idempotency_key,request_hash)
  values(new_reference,(p_data->>'room')::uuid,p_data->>'name',p_data->>'email',p_data->>'phone',(p_data->>'checkIn')::date,(p_data->>'checkOut')::date,(p_data->>'adults')::integer,(p_data->>'children')::integer,(p_data->>'rooms')::integer,quote,(quote->>'subtotal')::bigint,(quote->>'tax')::bigint,quote->>'currency',p_data->>'requests',p_data->>'preferred',submission,p_hash)
  on conflict(reference) do nothing returning * into saved;
  exit when found;
 end loop;
 return jsonb_build_object('id',saved.id,'reference',saved.reference,'quote',quote,'created',true);
end $$;
revoke all on function submit_hotel_enquiry(jsonb,text) from public,anon,authenticated;
grant execute on function submit_hotel_enquiry(jsonb,text) to service_role;
create function audit_hotel_change() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is not null then
  insert into audit_logs(actor_id,action,target) values(auth.uid(),tg_op,tg_table_name || ':' || coalesce(to_jsonb(new)->>'id',to_jsonb(old)->>'id',''));
 end if;
 return null;
end $$;
do $$ declare t text; begin
 foreach t in array array['profiles','room_types','room_pricing','reservations','availability_blocks','media_assets','hotel_settings','hotel_private_settings','pages','site_sections','gallery_items','hero_slides','dining_venues','experiences','testimonials','faqs','amenities'] loop
 execute format('create trigger hotel_audit after insert or update or delete on %I for each row execute function audit_hotel_change()',t);
 end loop;
end $$;



create table reservation_quote_history (
 id uuid primary key default gen_random_uuid(),
 reservation_id uuid not null references reservations,
 actor_id uuid references auth.users on delete set null,
 room_id uuid not null references room_types,
 check_in date not null,
 check_out date not null,
 adults integer not null,
 children integer not null,
 room_count integer not null,
 quote jsonb not null,
 created_at timestamptz not null default now()
);
alter table reservation_quote_history enable row level security;
revoke insert,update,delete on reservation_quote_history from anon,authenticated;
create policy team_quote_history on reservation_quote_history for select to authenticated using(hotel_role() in ('admin','staff'));

create function revise_hotel_stay(p_id uuid,p_stay jsonb) returns void language plpgsql security definer set search_path=public as $$
declare current_booking reservations; room uuid; start_on date; end_on date; new_adults integer; new_children integer; room_quantity integer; quote jsonb;
begin
 if coalesce(hotel_role(),'') not in ('admin','staff') then raise exception 'Access denied'; end if;
 select * into current_booking from reservations where id=p_id for update;
 if not found or current_booking.status not in ('new','contacted','pending confirmation','confirmed') then raise exception 'Booking cannot be revised'; end if;
 room:=(p_stay->>'room')::uuid; start_on:=(p_stay->>'checkIn')::date; end_on:=(p_stay->>'checkOut')::date;
 new_adults:=(p_stay->>'adults')::integer; new_children:=(p_stay->>'children')::integer; room_quantity:=(p_stay->>'rooms')::integer;
 if (room,start_on,end_on,new_adults,new_children,room_quantity) is not distinct from (current_booking.room_id,current_booking.check_in,current_booking.check_out,current_booking.adults,current_booking.children,current_booking.room_count) then return; end if;
 perform 1 from room_types where id in (room,current_booking.room_id) order by id for update;
 quote:=hotel_quote(room,start_on,end_on,room_quantity,new_adults,new_children,p_id);
 insert into reservation_quote_history(reservation_id,actor_id,room_id,check_in,check_out,adults,children,room_count,quote)
 values(p_id,auth.uid(),current_booking.room_id,current_booking.check_in,current_booking.check_out,current_booking.adults,current_booking.children,current_booking.room_count,current_booking.price_breakdown);
 update reservations set room_id=room,check_in=start_on,check_out=end_on,adults=new_adults,children=new_children,room_count=room_quantity,
 price_breakdown=quote,subtotal=(quote->>'subtotal')::bigint,tax=(quote->>'tax')::bigint,currency=quote->>'currency' where id=p_id;
end $$;
revoke all on function revise_hotel_stay(uuid,jsonb) from public,anon;
grant execute on function revise_hotel_stay(uuid,jsonb) to authenticated;


create function add_availability_block(p_data jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
 if coalesce(hotel_role(),'') not in ('admin','staff') then raise exception 'Access denied'; end if;
 insert into availability_blocks(room_id,start_date,end_date,quantity,reason)
 values((p_data->>'room_id')::uuid,(p_data->>'start_date')::date,(p_data->>'end_date')::date,(p_data->>'quantity')::integer,left(p_data->>'reason',1000));
end $$;
create function remove_availability_block(p_id uuid) returns void language plpgsql security definer set search_path=public as $$
begin
 if coalesce(hotel_role(),'') not in ('admin','staff') then raise exception 'Access denied'; end if;
 delete from availability_blocks where id=p_id;
end $$;
revoke all on function add_availability_block(jsonb),remove_availability_block(uuid) from public,anon;
grant execute on function add_availability_block(jsonb),remove_availability_block(uuid) to authenticated;
create function daily_availability(p_room uuid,p_start date,p_days integer) returns table(day date,available integer) language plpgsql set search_path=public as $$
begin
 if coalesce(hotel_role(),'') not in ('admin','staff') or p_days not between 1 and 60 then raise exception 'Access denied or invalid range'; end if;
 return query select p_start+i,hotel_available(p_room,p_start+i) from generate_series(0,p_days-1) i;
end $$;
revoke all on function daily_availability(uuid,date,integer) from public,anon;
grant execute on function daily_availability(uuid,date,integer) to authenticated;


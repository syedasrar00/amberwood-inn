create function hotel_dashboard() returns jsonb language plpgsql stable set search_path=public as $$
declare hotel_zone text; today date; first_month date; inventory_metrics jsonb; reservation_metrics jsonb; monthly jsonb; booking_value jsonb;
begin
 if coalesce(hotel_role(),'') not in ('admin','staff') then raise exception 'Access denied'; end if;
 select timezone into hotel_zone from hotel_settings;
 today:=(now() at time zone hotel_zone)::date;
 first_month:=(date_trunc('month',today)-interval '5 months')::date;
 select jsonb_build_object('categories',count(*),'inventory',coalesce(sum(inventory),0)) into inventory_metrics from room_types where not archived;
 select jsonb_build_object(
  'new',count(*) filter(where status='new'),
  'pending',count(*) filter(where status in ('contacted','pending confirmation')),
  'confirmed',count(*) filter(where status='confirmed'),
  'cancelled',count(*) filter(where status='cancelled'),
  'arrivals',count(*) filter(where status='confirmed' and check_in>=today),
  'departures',count(*) filter(where status in ('confirmed','checked in') and check_out>=today)
 ) into reservation_metrics from reservations;
 select jsonb_agg(jsonb_build_object('month',to_char(m.month,'YYYY-MM'),'enquiries',coalesce(t.count,0)) order by m.month)
 into monthly
 from generate_series(first_month::timestamp,today::timestamp,interval '1 month') as m(month)
 left join (
  select date_trunc('month',created_at at time zone hotel_zone) as month,count(*) as count
  from reservations where created_at>=first_month::timestamp at time zone hotel_zone
  group by 1
 ) t on t.month=m.month;
 select coalesce(jsonb_agg(jsonb_build_object('currency',grouped.currency,'total',grouped.total)),'[]'::jsonb) into booking_value
 from (select currency,sum(estimated_total) total from reservations where status in ('confirmed','checked in','checked out') group by currency) grouped;
 return jsonb_build_object('metrics',inventory_metrics||reservation_metrics,'monthly',monthly,'booking_value',booking_value);
end $$;
revoke all on function hotel_dashboard() from public,anon;
grant execute on function hotel_dashboard() to authenticated;


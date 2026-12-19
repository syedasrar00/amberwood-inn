-- Local development fixture. Publish manually in a disposable database to test public routes.
insert into room_types(slug,name,description,bed_type,capacity,inventory,base_price)
values ('development-room','Development room','Development fixture for testing.','Development bed configuration',3,4,450000)
on conflict(slug) do nothing;


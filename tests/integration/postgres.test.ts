import {readFile,readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {btree_gist} from '@electric-sql/pglite/contrib/btree_gist';
import {afterAll,beforeAll,expect,it} from 'vitest';

const room='11111111-0000-4000-a000-000000000001';
const admin='11111111-0000-4000-a000-000000000003';
const staff='11111111-0000-4000-a000-000000000004';
const db=new PGlite({extensions:{btree_gist}});
const start='2027-06-04';
const end='2027-06-08';
let enquiryId:string;

beforeAll(async()=>{
 await db.exec(`
 create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth; create schema storage; create schema extensions;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);
 create table storage.objects(id uuid primary key,bucket_id text,name text);
 alter table storage.objects enable row level security;
 grant usage on schema auth,public,storage to anon,authenticated,service_role;
 alter default privileges for role postgres in schema public grant all on tables to anon,authenticated,service_role;
 `);
 for(const file of (await readdir('supabase/migrations')).sort()){
  const sql=await readFile('supabase/migrations/'+file,'utf8');
  try { await db.exec(sql); } catch(error) {
   const position=Number((error as {position?:string}).position??0);
   throw new Error(file+' at '+position+': '+sql.slice(Math.max(0,position-120),position+120),{cause:error});
  }
 }
 await db.exec(`insert into auth.users values ('${admin}'),('${staff}');
 insert into profiles(id,role) values('${admin}','admin'),('${staff}','staff');
 insert into room_types(id,slug,name,description,bed_type,capacity,inventory,base_price,published) values('${room}','test-room','Test Room','Fixture','Double',2,2,10000,true);
 update hotel_settings set tax_bps=1250;
 insert into room_pricing(room_id,kind,start_date,end_date,price) values
 ('${room}','weekend','2027-06-01','2027-07-01',12000),
 ('${room}','seasonal','2027-06-05','2027-06-07',15500),
 ('${room}','override','2027-06-06','2027-06-07',18000);
 `);
});
afterAll(async()=>{await db.close()});

it('calculates nightly rates, taxes, capacity and date limits in PostgreSQL',async()=>{
 const {rows}=await db.query<{quote:{nights:number;rates:{rate:number}[];subtotal:number;tax:number;total:number}}>('select hotel_quote($1,$2,$3,1,2,0) quote',[room,start,end]);
 expect(rows[0].quote).toMatchObject({nights:4,subtotal:55500,tax:6938,total:62438});
 expect(rows[0].quote.rates.map(rate=>rate.rate)).toEqual([12000,15500,18000,10000]);
 await expect(db.query('select hotel_quote($1,$2,$3,1,2,1)',[room,start,end])).rejects.toThrow('Invalid guest capacity');
 await expect(db.query('select hotel_quote($1,$2,$3,1,1,0)',[room,'2000-01-01','2000-01-02'])).rejects.toThrow('Invalid stay details');
 await expect(db.query("insert into room_pricing(room_id,kind,start_date,end_date,price) values($1,'override','2027-06-06','2027-06-10',20000)",[room])).rejects.toThrow(/exclusion/);
});
it('preserves an idempotent quote and only consumes inventory after confirmation',async()=>{
 const request={idempotency:'22222222-0000-4000-a000-000000000001',room,checkIn:start,checkOut:end,adults:2,children:0,rooms:2,name:'Test Guest',email:'guest@example.com',phone:'+919876543210',requests:'',preferred:'email'};
 const query=(hash:string)=>db.query<{result:{id:string;reference:string;created:boolean}}>('select submit_hotel_enquiry($1,$2) result',[JSON.stringify(request),hash]);
 const {rows:[{result}]}=await query('hash');
 enquiryId=result.id;
 expect(result.reference).toMatch(/^AMB-\d{4}-[0-9A-F]{6}$/);
 expect((await query('hash')).rows[0].result).toMatchObject({id:enquiryId,created:false});
 await expect(query('changed')).rejects.toThrow('Submission key already used');
 expect((await db.query('select hotel_available($1,$2) remaining',[room,start])).rows[0]).toEqual({remaining:2});
 await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${staff}',false)`);
 await db.query("select transition_reservation($1,'confirmed')",[enquiryId]);
 await expect(db.query("select transition_reservation($1,'new')",[enquiryId])).rejects.toThrow('Invalid transition');
 expect((await db.query('select hotel_available($1,$2) remaining',[room,start])).rows[0]).toEqual({remaining:0});
 expect((await db.query('select hotel_available($1,$2) remaining',[room,end])).rows[0]).toEqual({remaining:2});
 await db.exec('reset role');
 await expect(db.query('update room_types set inventory=1 where id=$1',[room])).rejects.toThrow('Inventory is already committed');
});
it('enforces anonymous and staff access, and lets administrators create room categories',async()=>{
 await db.exec('set role anon');
 expect((await db.query('select * from reservations')).rows).toEqual([]);
 expect((await db.query('select * from hotel_private_settings')).rows).toEqual([]);
 expect((await db.query('select * from profiles')).rows).toEqual([]);
 expect((await db.query('select * from room_types')).rows).toHaveLength(1);
 await expect(db.query('select transition_reservation($1,$2)',[enquiryId,'cancelled'])).rejects.toThrow(/permission denied/);
 await db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${staff}',false)`);
 expect((await db.query('update room_types set name=$1 where id=$2 returning id',['Denied',room])).rows).toEqual([]);
 await expect(db.query("update profiles set role='admin' where id=$1",[staff])).rejects.toThrow(/permission denied/);
 await db.exec(`select set_config('request.jwt.claim.sub','${admin}',false)`);
 await db.query("insert into room_types(slug,name,description,bed_type,capacity,inventory,base_price) values('draft','Draft','Fixture','Bed',1,1,9000)");
 expect((await db.query("select slug from room_types where slug='draft'")).rows).toEqual([{slug:'draft'}]);
 await db.exec('reset role');
});
it('changes confirmed stay dates atomically and preserves the old quote',async()=>{
 await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${staff}',false)`);
 const updated={room,checkIn:'2027-06-05',checkOut:'2027-06-09',adults:2,children:0,rooms:2};
 await db.query('select revise_hotel_stay($1,$2)',[enquiryId,JSON.stringify(updated)]);
 expect((await db.query('select hotel_available($1,$2) remaining',[room,start])).rows[0]).toEqual({remaining:2});
 expect((await db.query('select hotel_available($1,$2) remaining',[room,end])).rows[0]).toEqual({remaining:0});
 expect((await db.query('select quote from reservation_quote_history where reservation_id=$1',[enquiryId])).rows[0]).toMatchObject({quote:{subtotal:111000}});
 const {rows:[{dashboard}]}=await db.query<{dashboard:{metrics:Record<string,number>;monthly:unknown[];booking_value:{currency:string;total:number}[]}}>('select hotel_dashboard() dashboard');
 expect(dashboard.metrics).toMatchObject({categories:2,inventory:3,confirmed:1});
 expect(dashboard.monthly).toHaveLength(6);
 expect(dashboard.booking_value[0].currency).toBe('INR');
 await db.exec('reset role');
});




it('restricts editorial writes and validates homepage configuration',async()=>{
 await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${staff}',false)`);
 expect((await db.query("update hotel_settings set sections='{}' returning id")).rows).toEqual([]);
 await db.exec(`select set_config('request.jwt.claim.sub','${admin}',false)`);
 await expect(db.query("insert into pages(slug,title) values('admin','Collision')")).rejects.toThrow(/pages_web_slug/);
 await expect(db.query("insert into hero_slides(slug,title,published) values('empty','Empty',true)")).rejects.toThrow(/published_slide_photo/);
 await expect(db.query(`update hotel_settings set sections='{"homeOrder":["rooms","rooms"]}'`)).rejects.toThrow(/valid_home_layout/);
 await db.exec(`update hotel_settings set sections='{"homeOrder":["rooms","offer"],"homeHidden":["rooms"]}';
 insert into site_sections(slug,title,published) values ('offer','Offer',true),('private','Private',false);
 reset role;set role anon;`);
 expect((await db.query("select slug from site_sections")).rows).toEqual([{slug:'offer'}]);
 await db.exec('reset role');
});

it('only lets admins delete resolved contacts and keeps delivery and audit history',async()=>{
 const {rows:[{id}]}=await db.query<{id:string}>("insert into contact_enquiries(full_name,email,message) values('Test Guest','test@example.com','An example message') returning id");
 await db.query("insert into notification_logs(contact_id,kind,status) values($1,'contact','sent')",[id]);
 try{
  await db.exec(`set role authenticated;select set_config('request.jwt.claim.sub','${admin}',false)`);
  const remove=()=>db.query('delete from contact_enquiries where id=$1 returning id',[id]);
  expect((await remove()).rows).toEqual([]);
  await db.query('update contact_enquiries set resolved=true where id=$1',[id]);
  await db.exec(`select set_config('request.jwt.claim.sub','${staff}',false)`);
  expect((await remove()).rows).toEqual([]);
  await db.exec(`select set_config('request.jwt.claim.sub','${admin}',false)`);
  expect((await remove()).rows).toEqual([{id}]);
  expect((await db.query("select contact_id from notification_logs where kind='contact'")).rows).toEqual([{contact_id:null}]);
  expect((await db.query("select actor_id from audit_logs where action='DELETE' and target=$1",['contact_enquiries:'+id])).rows).toEqual([{actor_id:admin}]);
 }finally{await db.exec('reset role')}
});
it('blocks staff, stale deletes and removal of rooms with linked reservations',async()=>{
 try{
  await db.exec(`set role authenticated;select set_config('request.jwt.claim.sub','${staff}',false)`);
  expect((await db.query("delete from site_sections where slug='offer' returning id")).rows).toEqual([]);
  await db.exec(`select set_config('request.jwt.claim.sub','${admin}',false)`);
  await expect(db.query('delete from room_types where id=$1',[room])).rejects.toThrow(/foreign key/);
  expect((await db.query("delete from site_sections where slug='offer' and updated_at='2020-01-01' returning id")).rows).toEqual([]);
  expect((await db.query("delete from site_sections where slug='offer' returning slug")).rows).toEqual([{slug:'offer'}]);
 }finally{await db.exec('reset role')}
});

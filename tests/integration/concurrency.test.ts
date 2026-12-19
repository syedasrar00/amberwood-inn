import {Client} from 'pg';
import {expect,it} from 'vitest';
import {randomUUID} from 'node:crypto';

const url=process.env.TEST_DATABASE_URL;
it.skipIf(!url)('serializes simultaneous confirmations against one room in disposable Supabase',async()=>{
 const db=new Client({connectionString:url});const other=new Client({connectionString:url});
 await Promise.all([db.connect(),other.connect()]);
 const id=randomUUID();
 const person=randomUUID();
 const date=(offset:number)=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10);
 const start=date(40);const end=date(42);
 try{
  await db.query("insert into auth.users(id,email) values($1,$2)",[person,person+'@example.com']);
  await db.query("insert into profiles(id,role) values($1,'staff')",[person]);
  await db.query("insert into room_types(id,slug,name,description,bed_type,capacity,inventory,base_price,published) values($1::uuid,$1::uuid::text,'Concurrency fixture','Disposable fixture','Bed',2,1,10000,true)",[id]);
  const ids=[];
  for(let n=0;n<2;n++){
   const {rows}=await db.query('select submit_hotel_enquiry($1,$2) result',[JSON.stringify({room:id,idempotency:randomUUID(),checkIn:start,checkOut:end,adults:1,children:0,rooms:1,name:'Test Guest',email:'guest@example.com',phone:'+919876543210',requests:'',preferred:'email'}),'fixture']);
   ids.push(rows[0].result.id);
  }
  await Promise.all([db,other].map(client=>client.query("select set_config('request.jwt.claim.sub',$1,false)",[person])));
  await Promise.all([db,other].map(client=>client.query('set role authenticated')));
  const outcomes=await Promise.allSettled([db.query("select transition_reservation($1,'confirmed')",[ids[0]]),other.query("select transition_reservation($1,'confirmed')",[ids[1]])]);
  expect(outcomes.filter(result=>result.status==='fulfilled')).toHaveLength(1);
  expect(outcomes.filter(result=>result.status==='rejected')).toHaveLength(1);
  expect(outcomes.find(result=>result.status==='rejected')).toMatchObject({reason:{message:'Insufficient inventory'}});
  expect((await db.query('select hotel_available($1,$2) available',[id,start])).rows[0].available).toBe(0);
 } finally {
  await Promise.allSettled([db.end(),other.end()]);
 }
});


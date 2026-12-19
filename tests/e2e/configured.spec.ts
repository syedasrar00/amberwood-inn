import {expect,test} from '@playwright/test';
import {createClient} from '@supabase/supabase-js';

test.skip(process.env.E2E_SUPABASE!=='1','Requires dedicated disposable Supabase and administrator credentials.');
test('publish room, change pricing, enquire, confirm and verify availability',async({page})=>{
 const password=process.env.E2E_ADMIN_PASSWORD!;
 const email=process.env.E2E_ADMIN_EMAIL!;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL!;
 const secret=process.env.SUPABASE_SECRET_KEY!;
 expect(Boolean(url&&secret&&email&&password)).toBeTruthy();
 const db=createClient(url,secret,{auth:{persistSession:false}});
 const suffix=Date.now();
 const name='E2E room '+suffix;
 await page.goto('/admin/login');
 await page.getByLabel('Email',{exact:true}).fill(email);
 await page.getByLabel('Password',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Sign in'}).click();
 await expect(page.getByRole('heading',{name:'Hotel overview'})).toBeVisible();
 await page.goto('/admin/rooms/new');
 for (const [label,value] of [['Slug','e2e-room-'+suffix],['Name',name],['Description','Local end-to-end fixture'],['Bed configuration','Test bed'],['Guests per room','2'],['Inventory','1'],['Base price in minor units','450000']]){
  await page.getByLabel(label,{exact:true}).fill(value);
 }
 await page.getByLabel('Published').check();
 await page.getByRole('button',{name:'Save rooms'}).click();
 await expect(page.getByRole('status')).toContainText('Changes saved');
 await page.getByRole('row').filter({hasText:name}).getByRole('link',{name:'Edit'}).click();
 await page.getByLabel('Base price in minor units').fill('520000');
 await page.getByRole('button',{name:'Save rooms'}).click();
 await page.goto('/rooms');
 await page.getByRole('article').filter({hasText:name}).getByRole('link',{name:'View Room',exact:true}).click();
 await expect(page.getByText(/5,200/)).toBeVisible();
 const date=(days:number)=>new Date(Date.now()+days*86400000).toISOString().slice(0,10);
 await page.getByLabel('Check-in',{exact:true}).fill(date(14));
 await page.getByLabel('Check-out',{exact:true}).fill(date(16));
 await page.getByLabel('Full name').fill('E2E Guest');
 await page.getByLabel('Email',{exact:true}).fill('guest@example.com');
 await page.getByLabel('Phone',{exact:true}).fill('+919876543210');
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Send Reservation Enquiry'}).click();
 const reference=(await page.getByText(/AMB-\d{4}-[A-F0-9]{6}/).last().textContent())!.match(/AMB-\d{4}-[A-F0-9]{6}/)![0];
 const saved=await db.from('reservations').select('id,room_id,status').eq('reference',reference).single();
 expect(saved.error).toBeNull();
 expect(saved.data?.status).toBe('new');
 await page.goto('/admin/reservations/'+saved.data!.id);
 await page.getByText('Change status',{exact:true}).click();
 await page.getByLabel('New status').selectOption('confirmed');
 await page.getByRole('button',{name:'Confirm status change'}).click();
 await expect(page.getByRole('status')).toContainText('Changes saved');
 const remaining=await db.rpc('hotel_available',{p_room:saved.data!.room_id,p_day:date(14)});
 expect(remaining.data).toBe(0);
});


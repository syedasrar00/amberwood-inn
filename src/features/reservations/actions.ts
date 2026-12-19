'use server';
import {createHash} from 'node:crypto';
import {cookies,headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {privilegedClient} from '@/lib/supabase/server';
import {money,settings} from '@/features/content/public';
import {sendHotelEmail} from '@/lib/email';
import {stayMessage,whatsapp} from '@/lib/whatsapp';
import {availabilitySchema,contactSchema,hotelDate,reservationSchema,staySchema,type EnquiryState,type Quote} from './validation';

async function rateLimit(key:string) {
 const request=await headers();
 const ip=request.get('x-vercel-forwarded-for')?.split(',')[0] ?? request.get('x-real-ip') ?? 'local';
 const hash=createHash('sha256').update(key+':'+ip+':'+process.env.SUPABASE_SECRET_KEY).digest('hex');
 const {data}=await privilegedClient()?.rpc('consume_enquiry_limit',{p_key:hash}) ?? {};
 return data===true;
}
async function human(form:FormData) {
 const secret=process.env.TURNSTILE_SECRET_KEY;
 if (!secret) return true;
 const token=form.get('cf-turnstile-response');
 if (typeof token!=='string'||!token) return false;
 try {
  const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(5000)});
  return (await response.json()).success===true;
 } catch { return false; }
}
export async function quoteStay(form:FormData):Promise<EnquiryState> {
 const db=privilegedClient();
 if (!db) return {error:'Online availability is currently unavailable.'};
 const parsed=staySchema.safeParse(Object.fromEntries(form));
 if(!parsed.success)return {error:parsed.error.issues[0].message};
 if(!await rateLimit('quote'))return {error:'Too many quote requests. Please try again shortly.'};
 const stay=parsed.data;
 const {data,error}=await db.rpc('hotel_quote',{p_room:stay.room,p_start:stay.checkIn,p_end:stay.checkOut,p_count:stay.rooms,p_adults:stay.adults,p_children:stay.children});
 return error?{error:'No quote is available for these dates and guest counts.'}:{quote:data as Quote};
}
export async function reserve(_:EnquiryState,form:FormData):Promise<EnquiryState> {
 const db=privilegedClient();
 if (!db) return {error:'Online enquiries are currently unavailable. Please use the contact page.'};
 const parsed=reservationSchema.safeParse(Object.fromEntries(form));
 if(!parsed.success)return {error:parsed.error.issues[0].message};
 const stay=parsed.data;
 const hotel=await settings();
 if(stay.checkIn<hotelDate(hotel.timezone))return {error:'Choose a check-in date from today onward.'};
 if(!await rateLimit('reserve')||!await human(form))return {error:'The submission could not be verified. Please try again shortly.'};
 const hash=createHash('sha256').update(JSON.stringify(stay)).digest('hex');
 const {data,error}=await db.rpc('submit_hotel_enquiry',{p_data:stay,p_hash:hash});
 if(error||!data)return {error:'The enquiry could not be saved. Check your dates and guest counts, or try again shortly.'};
 const quote=data.quote as Quote;
 if(data.created){
  const {data:privateSettings}=await db.from('hotel_private_settings').select('notification_email').maybeSingle();
  await Promise.all([sendHotelEmail('new-reservation',privateSettings?.notification_email,'New enquiry '+data.reference,'A reservation enquiry is ready to review in the administration portal.',{reservation_id:data.id}),sendHotelEmail('acknowledgement',stay.email,'Amberwood Inn enquiry '+data.reference,'Thank you for choosing Amberwood Inn. Your reservation enquiry has been received. Our team will contact you to confirm availability and finalize your stay.',{reservation_id:data.id})]);
 }
 const chat=whatsapp(hotel.whatsapp,stayMessage({...stay,room:quote.room,reference:data.reference,total:money(quote.total,quote.currency)}));
 const path='/reservation/success/'+data.reference;
 (await cookies()).set('amberwood_'+data.reference,JSON.stringify({total:quote.total,currency:quote.currency,chat:chat||undefined}),{path,maxAge:900,httpOnly:true,sameSite:'lax',secure:process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https://')===true});
 redirect(path);
}
export async function contact(_:EnquiryState,form:FormData):Promise<EnquiryState> {
 const db=privilegedClient();
 if(!db)return {error:'The contact form is currently unavailable.'};
 const values=Object.fromEntries(form);
 const parsed=form.get('kind')==='availability'?availabilitySchema.safeParse(values):contactSchema.safeParse(values);
 if(parsed.success&&'checkIn' in parsed.data&&parsed.data.checkIn<hotelDate((await settings()).timezone))return {error:'Choose a check-in date from today onward.'};
 if(!parsed.success)return {error:parsed.error.issues[0].message};
 if(!await rateLimit('contact')||!await human(form))return {error:'The submission could not be verified. Please try again shortly.'};
 const {data,error}=await db.from('contact_enquiries').insert({full_name:parsed.data.name,email:parsed.data.email,message:parsed.data.message}).select('id').single();
 if(error)return {error:'The message could not be saved. Please try again.'};
 const {data:config}=await db.from('hotel_private_settings').select('notification_email').maybeSingle();
 await sendHotelEmail('contact',config?.notification_email,'New Amberwood Inn contact enquiry','A contact enquiry is ready to review in the administration portal.',{contact_id:data.id});
 return {reference:'saved'};
}


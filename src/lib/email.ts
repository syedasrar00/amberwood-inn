import 'server-only';
import {Resend} from 'resend';
import {privilegedClient} from '@/lib/supabase/server';

const escape=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]||char));
export async function sendHotelEmail(kind:string,to:string|null|undefined,subject:string,body:string,link:{reservation_id?:string;contact_id?:string}) {
 const database=privilegedClient();
 const {RESEND_API_KEY,EMAIL_FROM}=process.env;
 if (!database || !RESEND_API_KEY || !EMAIL_FROM || !to) return;
 let status='failed';
 let providerId:null|string=null;
 try {
  const {data,error}=await new Resend(RESEND_API_KEY).emails.send({from:EMAIL_FROM,to,subject,text:body,html:'<div style="background:#f8f5ee;color:#17291f;padding:30px;font-family:Georgia"><h1>Amberwood Inn</h1><p style="white-space:pre-line">'+escape(body)+'</p></div>'},{idempotencyKey:kind+'/'+(link.reservation_id||link.contact_id)});
  if (!error && data){status='sent';providerId=data.id;}
 } catch { /* Record a failed attempt without logging guest data. */ }
 await database.from('notification_logs').insert({...link,kind,status,provider_id:providerId});
}


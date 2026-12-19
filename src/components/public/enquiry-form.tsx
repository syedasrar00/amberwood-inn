'use client';
import Link from 'next/link';
import Script from 'next/script';
import {useActionState,useState,useTransition} from 'react';
import {useForm} from 'react-hook-form';
import {contact,quoteStay,reserve} from '@/features/reservations/actions';
import {availabilitySchema,contactSchema,reservationSchema,type EnquiryState} from '@/features/reservations/validation';

type Option={id:string;name:string};
const format=(amount:number,currency:string)=>new Intl.NumberFormat('en-IN',{style:'currency',currency}).format(amount/100);
export function EnquiryForm({options=[],defaults={},contactOnly=false,availability=false,today,idempotency}:{options?:Option[];defaults?:Record<string,string>;contactOnly?:boolean;availability?:boolean;today?:string;idempotency?:string}) {

 const [status,action,busy]=useActionState(contactOnly||availability?contact:reserve,{});
 const [validation,setValidation]=useState('');
 const [quote,setQuote]=useState<EnquiryState>({});
 const [waiting,start]=useTransition();
 const {register}=useForm<Record<string,string>>();
 const turnstile=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
 if(status.reference)return <div className="notice" role="status"><h2>{contactOnly||availability?'Message received.':'Enquiry received.'}</h2>{contactOnly||availability?<p>{availability?'Your dates have been sent to the hotel. No room has been reserved.':'Thank you for contacting Amberwood Inn.'}</p>:<><p>Reference <strong>{status.reference}</strong></p><p>Thank you for choosing Amberwood Inn. Your reservation enquiry has been received. Our team will contact you to confirm availability and finalize your stay.</p><p>Your booking is pending confirmation.</p>{status.chat&&<a className="button dark" href={status.chat}>Follow up on WhatsApp</a>}</>}</div>;
 return <form className="form-grid" action={action} onChange={()=>{if(quote.quote)setQuote({});}} onSubmit={event=>{
  const values=Object.fromEntries(new FormData(event.currentTarget));
  const parsed=(availability?availabilitySchema:contactOnly?contactSchema:reservationSchema).safeParse(values);
  if(!parsed.success){event.preventDefault();setValidation(parsed.error.issues[0].message);}
  else setValidation('');
 }}>
 {availability&&<input type="hidden" name="kind" value="availability"/>}
 {!contactOnly&&<>
 {!availability&&<>
 <input type="hidden" name="idempotency" value={idempotency}/>
 <label className="wide">Room category<select {...register('room')} defaultValue={defaults.room||''} required><option value="">Choose a room</option>{options.map(option=><option key={option.id} value={option.id}>{option.name}</option>)}</select></label></>}
 <label>Check-in<input {...register('checkIn')} type="date" min={today} defaultValue={defaults.checkIn} required/></label><label>Check-out<input {...register('checkOut')} type="date" min={today} defaultValue={defaults.checkOut} required/></label>
 <label>Adults<input {...register('adults')} type="number" min="1" max="600" defaultValue={defaults.adults||2} required/></label><label>Children<input {...register('children')} type="number" min="0" max="600" defaultValue={defaults.children||0} required/></label>
 <label>Rooms<input {...register('rooms')} type="number" min="1" max="20" defaultValue={defaults.rooms||1} required/></label>
 {!availability&&<>
 <label>Preferred contact method<select {...register('preferred')}><option value="email">Email</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option></select></label>
 <div className="wide"><button type="button" className="button outline" disabled={waiting} onClick={event=>{const form=event.currentTarget.form;if(form){const values=new FormData(form);start(async()=>setQuote(await quoteStay(values)));}}}>{waiting?'Checking…':'Estimate your stay'}</button>
 {quote.error&&<p className="form-error" role="alert">{quote.error}</p>}{quote.quote&&<p role="status">{quote.quote.nights} nights · {format(quote.quote.subtotal,quote.quote.currency)} subtotal + {format(quote.quote.tax,quote.quote.currency)} tax. <strong>{format(quote.quote.total,quote.quote.currency)} estimated total.</strong></p>}</div></>}</>}
 <label>Full name<input {...register('name')} autoComplete="name" minLength={2} maxLength={120} required/></label>
 <label>Email<input {...register('email')} autoComplete="email" type="email" maxLength={254} required/></label>
 {!contactOnly&&!availability&&<label>Phone<input {...register('phone')} autoComplete="tel" type="tel" required/></label>}
 <label className="wide">{contactOnly?'Message':'Special requests'}<textarea {...register(contactOnly?'message':'requests')} rows={4} required={contactOnly} maxLength={contactOnly?2500:2000}/></label>
 <div hidden><label>Leave blank<input autoComplete="off" name="website" tabIndex={-1}/></label></div>
 <label className="wide check"><input name="consent" type="checkbox" required/><span>I agree to the <Link href="/privacy-policy" className="underline">privacy policy</Link> and consent to being contacted about this enquiry.</span></label>
 {turnstile&&<div className="wide"><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive"/><div className="cf-turnstile" data-sitekey={turnstile}/></div>}
 {(validation||status.error)&&<p className="wide form-error" role="alert">{validation||status.error}</p>}
 <div className="wide"><button className="button dark" disabled={busy}>{busy?'Sending…':availability?'Ask about availability':contactOnly?'Send Message':'Send Reservation Enquiry'}</button></div>
 </form>;
}


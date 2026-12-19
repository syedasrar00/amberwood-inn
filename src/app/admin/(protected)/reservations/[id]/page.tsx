import {reviseStay,updateGuest} from '@/features/administration/operations';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {z} from 'zod';
import {requireTeam} from '@/lib/auth';
import {money} from '@/features/content/public';
import {note,retryEmail,transition} from '@/features/administration/actions';
import {transitions} from '@/features/administration/modules';
import {whatsapp} from '@/lib/whatsapp';

export default async function ReservationDetail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string>>}){
 const [{id},query,{db,role}]=await Promise.all([params,searchParams,requireTeam()]);
 if(!z.uuid().safeParse(id).success)notFound();
 const [record,history,notes,logs,roomOptions,previousQuotes]=await Promise.all([
  db.from('reservations').select('*,room_types(name)').eq('id',id).maybeSingle(),
  db.from('reservation_status_history').select('*').eq('reservation_id',id).order('created_at'),
  db.from('reservation_notes').select('*').eq('reservation_id',id).order('created_at'),
  role==='admin'?db.from('notification_logs').select('*').eq('reservation_id',id).order('created_at',{ascending:false}):Promise.resolve({data:null}),
  db.from('room_types').select('id,name').eq('published',true).eq('archived',false).order('name'),
  db.from('reservation_quote_history').select('*').eq('reservation_id',id).order('created_at',{ascending:false}),
 ]);
 const stay=record.data;if(!stay)notFound();
 const chat=whatsapp(stay.phone,'Hello '+stay.full_name+', this is Amberwood Inn following up on '+stay.reference+'.');
 const latest=[...new Map((logs.data??[]).reverse().map(log=>[log.kind,log])).values()];
 return <><nav aria-label="Breadcrumb"><Link className="underline" href="/admin/reservations">Reservations</Link> / {stay.reference}</nav><h1>{stay.reference}</h1>
 {query.error&&<p role="alert" className="form-error">The update could not be saved. Check availability and current status.</p>}{query.saved&&<p role="status" className="notice">Changes saved.</p>}
 <p><strong>{stay.full_name}</strong> · {stay.room_types?.name} · {stay.status}</p><p>{stay.check_in} to {stay.check_out} · {stay.nights} nights · {stay.room_count} rooms</p><p>{stay.adults} adults · {stay.children} children</p><p>Preferred contact: {stay.preferred_contact}</p><div className="actions"><a className="text-link" href={'mailto:'+stay.email}>{stay.email}</a><a className="text-link" href={'tel:'+stay.phone}>{stay.phone}</a>{chat&&<a className="text-link" href={chat}>Open WhatsApp</a>}</div>
 <h2>Quoted price</h2><p>{money(stay.subtotal,stay.currency)} + {money(stay.tax,stay.currency)} tax = {money(stay.estimated_total,stay.currency)}</p><details><summary>Nightly rates</summary>{(stay.price_breakdown.rates??[]).map((night:{date:string;rate:number})=><p key={night.date}>{night.date} · {money(night.rate,stay.currency)} per room</p>)}</details><h2>Special requests</h2><p>{stay.special_requests||'None provided.'}</p>
 {!!transitions[stay.status]?.length&&<details className="notice"><summary>Change status</summary><form action={transition.bind(null,id,stay.status)} className="form-grid"><label>New status<select name="status" required>{transitions[stay.status].map(status=><option key={status}>{status}</option>)}</select></label><button className="button dark">Confirm status change</button></form></details>}
 <details className="notice"><summary>Edit guest details</summary><form action={updateGuest.bind(null,id)} className="form-grid"><label>Name<input name="name" defaultValue={stay.full_name} required/></label><label>Email<input name="email" defaultValue={stay.email} type="email" required/></label><label>Phone<input name="phone" defaultValue={stay.phone} type="tel" required/></label><label>Preferred contact<select name="preferred" defaultValue={stay.preferred_contact}><option>email</option><option>phone</option><option>whatsapp</option></select></label><label className="wide">Special requests<textarea name="requests" defaultValue={stay.special_requests}/></label><button className="button dark">Save guest details</button></form></details>
 {['new','contacted','pending confirmation','confirmed'].includes(stay.status)&&<details className="notice"><summary>Revise stay dates or room</summary><p>Revising the stay recalculates the quote at current rates and preserves the previous quote below.</p><form className="form-grid" action={reviseStay.bind(null,id)}>
 <label>Room<select required name="room" defaultValue={stay.room_id}><option value="">Choose a published room</option>{roomOptions.data?.map(room=><option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
 <label>Check-in<input name="checkIn" type="date" defaultValue={stay.check_in} required/></label><label>Check-out<input name="checkOut" type="date" defaultValue={stay.check_out} required/></label>
 <label>Adults<input name="adults" type="number" min="1" max="600" defaultValue={stay.adults} required/></label><label>Children<input name="children" type="number" min="0" max="600" defaultValue={stay.children} required/></label><label>Rooms<input name="rooms" type="number" min="1" max="20" defaultValue={stay.room_count} required/></label>
 <button className="button dark">Save revised stay</button></form></details>}
 {!!previousQuotes.data?.length&&<><h2>Previous quotes</h2>{previousQuotes.data.map(row=><p key={row.id}>{row.quote.room} · {row.check_in} to {row.check_out} · {money(row.quote.total,row.quote.currency)}</p>)}</>}
 <h2>Status history</h2>{history.data?.map(row=><p key={row.id}>{row.created_at.slice(0,10)} · {row.old_status?row.old_status+' → ':''}{row.new_status}</p>)}
 <h2>Internal notes</h2>{notes.data?.map(row=><p key={row.id} className="notice">{row.body}</p>)}<form action={note.bind(null,id)} className="form-grid"><label className="wide">New note<textarea name="body" rows={3} maxLength={2500} required/></label><button className="button dark">Add note</button></form>
 {role==='admin'&&<><h2>Email notifications</h2>{latest.length?latest.map(log=><div key={log.id} className="actions"><p>{log.kind} · {log.status}</p>{log.status==='failed'&&<form action={retryEmail.bind(null,id,log.kind)}><button className="button outline">Retry</button></form>}</div>):<p>No delivery attempts recorded.</p>}</>}
 </>;
}



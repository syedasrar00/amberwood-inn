import Link from 'next/link';
import {requireTeam} from '@/lib/auth';
import {settings,money} from '@/features/content/public';
import {Trends} from '@/components/admin/chart';

export default async function Dashboard(){
 const {db,role}=await requireTeam();
 const [hotel,stats,recent]=await Promise.all([settings(),db.rpc('hotel_dashboard'),db.from('reservations').select('id,reference,status,check_in').order('created_at',{ascending:false}).limit(8)]);
 const checks=role==='admin'?await Promise.all([
 db.from('room_types').select('id',{head:true,count:'exact'}).eq('published',true).eq('archived',false),
 db.from('media_assets').select('id',{head:true,count:'exact'}).eq('published',true),
 db.from('contact_enquiries').select('id',{head:true,count:'exact'}).eq('resolved',false),
 db.from('hotel_settings').select('email,phone,whatsapp,address').single()
 ] as const):null;
 const metrics={categories:'Room categories',inventory:'Total inventory',new:'New enquiries',pending:'Pending enquiries',confirmed:'Confirmed reservations',cancelled:'Cancelled reservations',arrivals:'Upcoming check-ins',departures:'Upcoming check-outs'};
 const totals: {currency:string;total:number}[]=stats.data?.booking_value??[];
 return <><h1>Hotel overview</h1>{role==='admin'&&<div className="quick-links">{[['preview','Preview content'],['layout','Arrange homepage'],['rooms/new','Add a room'],['hero','Edit hero slides'],['media','Upload photos'],['pages','Manage pages']].map(([route,label])=><Link key={route} href={'/admin/'+route}>{label} ↗</Link>)}</div>}{checks&&<section className="setup-panel"><h2>Website setup</h2>
 {checks.some(check=>check.error)?<p role="alert">Some setup checks could not load.</p>:<>
 <Link href="/admin/enquiries">Open guest messages and availability requests ({checks[2].count})</Link>
 {!checks[0].count&&<Link href="/admin/rooms">No published rooms. Verify room details, inventory and rates before publishing to enable estimates.</Link>}
 {!checks[1].count&&<Link href="/admin/media">Add existing website photos to the library or upload approved images.</Link>}
 {(!checks[3].data?.address||!(checks[3].data?.email||checks[3].data?.phone||checks[3].data?.whatsapp))&&<Link href="/admin/settings">Complete the hotel address and guest contact details.</Link>}
 <details><summary>Optional website content</summary><p>Publish verified entries to replace default content or enable additional features.</p>
 <div className="quick-links">{['hero','content','gallery','dining','experiences','testimonials','faqs'].map(key=><Link key={key} href={'/admin/'+key}>{key}</Link>)}</div></details>
 </>}</section>}{stats.error?<p role="alert">Hotel metrics could not load.</p>:<>
 <div className="metrics">{Object.entries(metrics).map(([key,label])=><div key={key}><span>{label}</span><strong>{stats.data.metrics[key]}</strong></div>)}</div>
 <h2>Confirmed booking value</h2><p>{totals.map(({currency,total})=>money(total,currency)).join(' · ')||money(0,hotel.currency)}</p><h2>Monthly enquiry trends</h2><Trends data={stats.data.monthly}/></>}
 <h2>Recent enquiries</h2>{recent.error?<p role="alert">Recent enquiries could not load.</p>:recent.data?.length?<div className="admin-table"><table><thead><tr><th>Reference</th><th>Status</th><th>Check-in</th></tr></thead><tbody>{recent.data.map(row=><tr key={row.id}><td><Link href={'/admin/reservations/'+row.id}>{row.reference}</Link></td><td>{row.status}</td><td>{row.check_in}</td></tr>)}</tbody></table></div>:<p>No enquiries yet.</p>}</>;
}

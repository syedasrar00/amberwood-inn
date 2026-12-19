import Link from 'next/link';
import {requireTeam} from '@/lib/auth';
import {statuses} from '@/features/administration/modules';
export default async function Reservations({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const {db}=await requireTeam();const query=await searchParams;
 const page=Math.min(10000,Math.max(Number.parseInt(query.page||'1',10)||1,1));
 const search=(query.q||'').trim().slice(0,100).replace(/[%_\\]/g,'');
 const status=statuses.includes(query.status)?query.status:'';
 let request=db.from('reservations').select('id,reference,full_name,status,check_in,check_out',{count:'exact'}).order('created_at',{ascending:false}).range((page-1)*20,page*20-1);
 if(status)request=request.eq('status',status);
 if(search)request=request.ilike(search.toUpperCase().startsWith('AMB-')?'reference':'full_name','%'+search+'%');
 const {data,count,error}=await request;
 const link=(n:number)=>'/admin/reservations?'+new URLSearchParams({q:search,status,page:String(n)});
 return <><h1>Reservations</h1><p className="mb-4"><Link className="button dark" href="/admin/reservations/new">Record offline booking</Link></p><form className="filters"><label className="field">Guest name or reference<input name="q" defaultValue={search}/></label><label className="field">Status<select name="status" defaultValue={status}><option value="">All statuses</option>{statuses.map(item=><option key={item}>{item}</option>)}</select></label><button className="button dark">Filter</button><Link className="button outline" href={'/api/admin/reservations/export?'+new URLSearchParams({q:search,status})}>Export CSV</Link></form>
 {error?<p role="alert">Reservations could not load.</p>:data?.length?<div className="admin-table"><table><thead><tr><th>Reference</th><th>Guest</th><th>Status</th><th>Check-in</th><th>Check-out</th></tr></thead><tbody>{data.map(row=><tr key={row.id}><td><Link href={'/admin/reservations/'+row.id}>{row.reference}</Link></td><td>{row.full_name}</td><td>{row.status}</td><td>{row.check_in}</td><td>{row.check_out}</td></tr>)}</tbody></table></div>:<p className="notice">No matching reservations.</p>}
 <div className="actions">{page>1&&<Link className="button outline" href={link(page-1)}>Previous</Link>}{(count??0)>page*20&&<Link className="button outline" href={link(page+1)}>Next</Link>}</div></>;
}



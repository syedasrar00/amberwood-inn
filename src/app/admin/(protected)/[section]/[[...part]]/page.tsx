import {DeleteButton} from '@/components/admin/delete-button';
import {website} from '@/features/content/website';
import {LiveCards} from '@/components/admin/live-cards';
import {HotelPhoto} from '@/components/public/photo';
import {builtins} from '@/features/content/layout';
import {RoomAssociations} from '@/components/admin/room-associations';
import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {z} from 'zod';
import {requireTeam} from '@/lib/auth';
import {modules} from '@/features/administration/modules';
import {teamRole} from '@/features/administration/actions';
import {Fields} from '@/components/admin/fields';
import {hotelDate} from '@/features/reservations/validation';
import {settings} from '@/features/content/public';

type Props={params:Promise<{section:string;part?:string[]}>;searchParams:Promise<Record<string,string>>};
const uuid=z.uuid();
export default async function ModulePage({params,searchParams}:Props){
 const [{section,part=[]},query]=await Promise.all([params,searchParams]);
 if(!Object.hasOwn(modules,section))notFound();
 const definition=modules[section];const {db,role}=await requireTeam(definition.admin);
 const visual=definition.fields.some(field=>field.type==='media');
 const [live,media,rooms]=await Promise.all([visual?website():Promise.resolve([]),role==='admin'?db.from('media_assets').select('id,alt,src,focal_x,focal_y').order('alt'):Promise.resolve({data:null}),db.from('room_types').select('id,name').order('name')]);
 const placements=live.filter(item=>item.section===section);
 if(section==='rooms'&&query.slot){
  const {data}=await db.from('room_types').select('id').eq('slug',query.slot).maybeSingle();
  if(!data)notFound();
  redirect('/admin/rooms/'+data.id+'/edit#'+(query.gallery?'room-gallery':'editor'));
 }
 const imageOptions=(media.data??[]).map(item=>({id:item.id,label:item.alt,src:item.src,position:item.focal_x+'% '+item.focal_y+'%'}));
 const roomOptions=(rooms.data??[]).map(item=>({id:item.id,label:item.name}));
 function deletion(row:Record<string,unknown>){
  if(section==='enquiries'&&(role!=='admin'||!row.resolved))return null;
  const room=roomOptions.find(option=>option.id===row.room_id)?.label||'Room';
  const label=section==='pricing'||section==='availability'
   ?[room,row.kind||row.reason,row.start_date+' to '+row.end_date].join(' / ')
   :section==='enquiries'?'message from '+row.full_name+' ('+String(row.created_at).slice(0,10)+')':String(row.name||row.title);
  return <DeleteButton section={section} id={String(row.id)} version={String(row.updated_at)} label={label} published={Boolean(row.published)}/>;
 }
 const formProps={section,media:imageOptions,rooms:roomOptions};
 const heading=<><nav aria-label="Breadcrumb"><Link className="underline" href="/admin">Dashboard</Link> / {definition.title}</nav><h1>{definition.title}</h1>{definition.fields.some(field=>field.type==='media')&&<div className="quick-links"><Link href={'/admin/preview#'+section}>Preview saved entries</Link></div>}{query.deleted&&<p role="status" className="notice">Record deleted.</p>}{query.saved&&<p role="status" className="notice">Changes saved.</p>}{query.error&&<p role="alert" className="form-error">The change could not be saved. Review the values or check whether the record conflicts with an existing one.</p>}</>;
 if(part.length){
  if(section!=='rooms')notFound();
  if(part.length===1&&part[0]==='new')return <>{heading}<h2>Create room category</h2><Fields {...formProps}/></>;
  if(part.length!==2||part[1]!=='edit'||!uuid.safeParse(part[0]).success)notFound();
  const {data}=await db.from('room_types').select('*').eq('id',part[0]).maybeSingle();
  if(!data)notFound();
  const [amenities,roomImages,roomAmenities]=await Promise.all([
   db.from('amenities').select('id,title').order('title'),
   db.from('room_images').select('media_id').eq('room_id',part[0]).order('display_order'),
   db.from('room_amenities').select('amenity_id').eq('room_id',part[0]),
  ]);
  return <>{heading}<h2 id="editor">Edit {data.name}</h2><LiveCards editing items={placements.filter(item=>item.slug===data.slug)}/><Fields {...formProps} row={data} current={placements.find(item=>item.slug===data.slug&&!item.extra)}/>{deletion(data)}<RoomAssociations room={data.id} media={imageOptions} amenities={(amenities.data??[]).map(item=>({id:item.id,label:item.title}))} selectedMedia={(roomImages.data??[]).map(item=>item.media_id)} selectedAmenities={(roomAmenities.data??[]).map(item=>item.amenity_id)}/></>;
 }
 if(definition.singleton){
  const {data,error}=await db.from(definition.table).select('*').eq('id',true).single();
  return <>{heading}{error?<p role="alert">Settings could not load.</p>:<Fields {...formProps} row={data}/>}</>;
 }
 const searchColumns:Record<string,string>={rooms:'name',enquiries:'full_name',availability:'reason','audit-logs':'target',pricing:'kind'};
 const searchColumn=searchColumns[section]||(definition.fields.some(field=>field.key==='title')?'title':'');
 const page=Math.min(10000,Math.max(1,Number.parseInt(query.page||'1',10)||1));
 let request=db.from(definition.table).select('*',{count:'exact'}).order('created_at',{ascending:false}).range((page-1)*20,page*20-1);
 if(query.q&&searchColumn)request=request.ilike(searchColumn,'%'+query.q.slice(0,100).replace(/[%_\\]/g,'')+'%');
 const {data,error,count}=await request;
 const columns:Record<string,string[]>={rooms:['name','inventory','base_price','published'],pricing:['room_id','kind','start_date','end_date','price'],availability:['room_id','start_date','end_date','quantity','reason'],enquiries:['full_name','email','message','resolved'],users:['id','role','created_at'],'audit-logs':['action','target','actor_id','created_at']};
 const keys=columns[section]||['title','slug','published','display_order'];
 if(definition.fields.some(field=>field.type==='media'))keys.unshift('photo');
 const target=placements.find(item=>item.slug===query.slot);
 const selected=uuid.safeParse(query.edit).success?(await db.from(definition.table).select('*').eq('id',query.edit).maybeSingle()).data:target?(await db.from(definition.table).select('*').eq('slug',target.slug).maybeSingle()).data:undefined;
 const current=placements.find(item=>item.slug===(selected?.slug||target?.slug));
 const slot=target?{slug:target.slug,title:target.title,body:target.body,display_order:target.order??0}:section==='content'&&Object.hasOwn(builtins,query.slot)?{slug:query.slot}:undefined;
 const editorial=definition.fields.some(field=>field.key==='title');
 const href=(p:number)=>'/admin/'+section+'?'+new URLSearchParams({page:String(p),q:query.q||''});
 const hotel=section==='availability'?await settings():null;
 const daily=hotel&&uuid.safeParse(query.room).success&&/^\d{4}-\d{2}-\d{2}$/.test(query.date||'')?await db.rpc('daily_availability',{p_room:query.room,p_start:query.date,p_days:14}):null;
 return <>{heading}
 {section==='rooms'&&<Link className="button dark" href="/admin/rooms/new">Add room</Link>}
 {placements.length>0&&<><h2>On the website</h2><LiveCards items={placements}/></>}
 {editorial&&<div className="quick-links"><Link href={'/admin/'+section+'#editor'}>+ Add record</Link></div>}
 {section==='enquiries'&&role==='admin'&&<p>Mark a message resolved to enable deletion.</p>}
 {section==='users'&&<form action={teamRole} className="form-grid"><label>Supabase Auth user ID<input name="id" required/></label><label>Role<select name="role"><option value="staff">Staff</option><option value="admin">Admin</option></select></label><button className="button dark">Assign role</button></form>}
 {hotel&&<><h2>Daily availability</h2><form className="filters"><label className="field">Room<select name="room" defaultValue={query.room} required><option value="">Choose a room</option>{roomOptions.map(room=><option key={room.id} value={room.id}>{room.label}</option>)}</select></label><label className="field">From<input type="date" name="date" defaultValue={query.date||hotelDate(hotel.timezone)} required/></label><button className="button dark">View 14 days</button></form>{daily?.error&&<p role="alert">Availability could not load.</p>}{daily?.data&&<div className="metrics">{daily.data.map((row:{day:string;available:number})=><div key={row.day}>{row.day}<strong>{row.available}</strong></div>)}</div>}<h2>Maintenance blocks</h2></>}
 {searchColumn&&<form className="filters"><label className="field">Search<input name="q" defaultValue={query.q}/></label><button className="button outline">Search</button></form>}
 {error?<p role="alert">Records could not load.</p>:data?.length?<div className="admin-table"><table><thead><tr>{keys.map(key=><th key={key}>{key.replaceAll('_',' ')}</th>)}{!definition.readonly&&<th>Actions</th>}</tr></thead><tbody>{data.map(row=><tr key={row.id}>{keys.map(key=><td key={key}>{key==='photo'?(()=>{const asset=imageOptions.find(item=>item.id===(row.cover_id||row.media_id));return asset?<HotelPhoto image={{...asset,alt:asset.label}}/>:'No image'})():key==='room_id'?roomOptions.find(room=>room.id===row[key])?.label||'Room unavailable':key==='published'?<span className={row[key]?'badge live':'badge'}>{row[key]?'Published':'Draft'}</span>:typeof row[key]==='boolean'?row[key]?'Yes':'No':String(row[key]??'—')}</td>)}{!definition.readonly&&<td><div className="record-actions">{section!=='availability'&&<Link href={section==='rooms'?'/admin/rooms/'+row.id+'/edit':href(page)+'&edit='+row.id+'#editor'}>Edit</Link>}{deletion(row)}</div></td>}</tr>)}</tbody></table></div>:<p className="notice">No records found.</p>}
 <div className="actions">{page>1&&<Link className="button outline" href={href(page-1)}>Previous</Link>}{(count??0)>page*20&&<Link className="button outline" href={href(page+1)}>Next</Link>}</div>
 {!definition.readonly&&section!=='rooms'&&(section!=='enquiries'||selected)&&<><h2 id="editor">{selected||target?'Edit '+(current?.title||selected?.title):'Add record'}</h2>
 {current&&<><h3 className="current-label">Currently on the website</h3><LiveCards editing items={[current]}/></>}
 <Fields key={String(selected?.id||slot?.slug||'new')} {...formProps} row={selected||slot} current={current}/>{selected&&deletion(selected)}</>}
 </>;
}

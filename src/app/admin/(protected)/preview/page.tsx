import {website} from '@/features/content/website';
import {LiveCards} from '@/components/admin/live-cards';
import Link from 'next/link';
import {requireTeam} from '@/lib/auth';
import {modules} from '@/features/administration/modules';
import {removeEntry} from '@/features/administration/actions';
import {HotelPhoto} from '@/components/public/photo';
import {photo,type Media} from '@/features/content/public';

type PreviewRow={id:string;slug:string;title:string;body:string;published:boolean;archived?:boolean;inventory?:number;media:(Media&{published:boolean})|null};

export default async function Preview(){
 const {db}=await requireTeam(true);
 const [live,groups]=await Promise.all([website(),Promise.all(['hero','rooms','content','gallery','pages','amenities','experiences','dining','testimonials','faqs'].map(async section=>{
  const room=section==='rooms';
  const fields=room?'id,slug,title:name,body:description,inventory,published,archived,media:media_assets!cover_id':'id,slug,title,body,published,media:media_assets';
  const {data,error}=await db.from(modules[section].table).select(fields+'(src,alt,focal_x,focal_y,published)').order(room?'name':'display_order').overrideTypes<PreviewRow[],{merge:false}>();
  return {section,room,error,rows:data??[]};
 }))]);
 return <><h1>Website preview</h1><p>Currently shown to guests. Open a location to see it on the site.</p>
 <div className="quick-links"><Link href="/admin/media">Manage photos</Link><Link href="/admin/layout">Arrange homepage</Link><Link href="/" target="_blank">View live site</Link></div>
 {groups.map(({section,room,error,rows})=><section key={section} id={section}>
 <h2>{modules[section].title}</h2>
 <LiveCards items={live.filter(item=>item.section===section)}/>
 {error?<p role="alert">Could not load this section.</p>:!rows.length&&!live.some(item=>item.section===section)?<Link className="underline" href={'/admin/'+section+(room?'/new':'#editor')}>Add an entry</Link>:rows.length===0?null:
 <details className="other-records"><summary>Manage saved records ({rows.length})</summary><div className="saved-previews">{rows.map(item=>{
 const live=item.published&&!item.archived;
 const edit='/admin/'+section+(room?'/'+item.id+'/edit':'?edit='+item.id+'#editor');
 return <article key={item.id}>
 {item.media?<HotelPhoto image={photo(item.media)} sizes="(max-width:700px) 95vw, 360px"/>:<div className="no-cover">No image assigned</div>}
 <div className="preview-copy">
 <span className={live?'badge live':'badge'}>{item.archived?'Archived':live?'Published':'Draft'}</span>
 {item.media&&!item.media.published&&<span className="badge">Photo hidden</span>}
 <h3>{item.title}</h3><p>{item.body}</p>
 <Link className="button dark" href={edit}>Edit</Link>
 {!item.published&&item.slug.startsWith('sample-')&&(!room||(item.slug==='sample-guest-room'&&item.inventory===0))&&<details><summary>Remove sample</summary>
 <p>This removes this draft and its edits. Photos remain in Media.</p>
 <form action={removeEntry.bind(null,section,item.id)}><button className="button outline">Confirm deletion</button></form></details>}
 </div></article>
 })}</div></details>}</section>)}</>
}

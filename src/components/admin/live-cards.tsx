import Link from 'next/link';
import {HotelPhoto} from '@/components/public/photo';
import type {LiveItem} from '@/features/content/website';

export function LiveCards({items,editing=false}:{items:LiveItem[];editing?:boolean}){
 return <div className="saved-previews live-cards">{items.map(({section,slug,title,body,image,locations,extra},index)=>
 <article key={section+slug+index}>
 {image&&<HotelPhoto image={image} sizes="(max-width:700px) 95vw, 360px"/>}
 <div className="preview-copy">
 <div className="where-used">{locations.map(({href,label})=><a key={href} href={href} target="_blank" rel="noopener">{label} ↗</a>)}</div>
 <h3>{title}</h3>{body&&<p>{body}</p>}
 {!editing&&<Link className="button dark" href={'/admin/'+section+'?slot='+encodeURIComponent(slug)+(extra?'&gallery=1':'')+'#editor'}>{extra?'Edit gallery':'Edit'}</Link>}
 </div></article>)}</div>
}

import {DeleteButton} from '@/components/admin/delete-button';
import {website} from '@/features/content/website';
import Link from 'next/link';
import {images} from '@/features/content/public';
import {registerPhoto} from '@/features/administration/actions';
import {MediaUpload} from '@/components/admin/media-upload';
import {requireTeam} from '@/lib/auth';
import {upload,updateMedia} from '@/features/administration/actions';
import {HotelPhoto} from '@/components/public/photo';
export default async function Media({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const [{db},query]=await Promise.all([requireTeam(true),searchParams]);
 const live=await website();
 function uses(src:string){
  const matches=live.filter(item=>item.image?.src===src);
  return matches.length?<div className="where-used">{matches.map((item,index)=><Link key={index} href={'/admin/'+item.section+'?slot='+encodeURIComponent(item.slug)+(item.extra?'&gallery=1':'')+'#editor'}>{item.locations.map(place=>place.label).join(' + ')} &middot; Edit</Link>)}</div>:<p>Not shown in current content</p>;
 }
 const {data,error}=await db.from('media_assets').select('*').order('created_at',{ascending:false});
 const available=images.filter(image=>!data?.some(item=>item.src===image.src));
 const categories=['hotel','rooms','garden','interiors','seasonal'];
 return <><h1>Media library</h1><p><Link className="underline" href="/admin/preview">Website preview</Link></p>{query.error&&<p role="alert" className="form-error">The media change could not be completed.</p>}{query.deleted&&<p role="status" className="notice">Image removed from the library.</p>}{query.saved&&<p className="notice" role="status">Media saved. Assign photos to an entry to show them on the website.</p>}
 {!error&&available.length>0&&<details open className="notice"><summary>Website photos ({available.length})</summary>
 <div className="room-grid">{available.map(image=><form key={image.src} action={registerPhoto}>
 <HotelPhoto image={image} className="media-preview"/><p>{image.alt}</p>{uses(image.src)}
 <button className="button dark" name="src" value={image.src}>Add to library</button>
 </form>)}</div></details>}
 <MediaUpload action={upload} categories={categories}/> {query.cleanup&&<p role="alert">The media record was removed. An administrator needs to clean up the orphaned storage object.</p>}
 {error?<p role="alert">Media could not load.</p>:!data?.length?<p className="notice">No additional uploads.</p>:<div className="room-grid">{data.map(item=><article key={item.id}><HotelPhoto image={{src:item.src,alt:item.alt,position:item.focal_x+'% '+item.focal_y+'%'}} className="media-preview"/>{uses(item.src)}<form action={updateMedia.bind(null,item.id)} className="form-grid"><label className="wide">Alt text<input name="alt" defaultValue={item.alt} minLength={3} maxLength={220} required/></label><label>Horizontal focus %<input type="number" name="x" min="0" max="100" defaultValue={item.focal_x} required/></label><label>Vertical focus %<input type="number" name="y" min="0" max="100" defaultValue={item.focal_y} required/></label><label>Category<select name="category" defaultValue={item.category}>{categories.map(category=><option key={category}>{category}</option>)}</select></label><button className="button dark">Save image</button></form><DeleteButton section="media" id={item.id} version={item.updated_at} label={item.alt}/></article>)}</div>}</>;
}



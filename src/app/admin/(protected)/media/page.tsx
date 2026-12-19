import Link from 'next/link';
import {images} from '@/features/content/public';
import {registerPhoto} from '@/features/administration/actions';
import {MediaUpload} from '@/components/admin/media-upload';
import {requireTeam} from '@/lib/auth';
import {upload,updateMedia,deleteMedia} from '@/features/administration/actions';
import {HotelPhoto} from '@/components/public/photo';
export default async function Media({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const [{db},query]=await Promise.all([requireTeam(true),searchParams]);
 const {data,error}=await db.from('media_assets').select('*').order('created_at',{ascending:false});
 const available=images.filter(image=>!data?.some(item=>item.src===image.src));
 const categories=['hotel','rooms','garden','interiors','seasonal'];
 return <><h1>Media library</h1><p>Upload a photo here, then select it in a room or section and save. <Link className="underline" href="/admin/preview">Preview saved entries</Link></p>{query.error&&<p role="alert" className="form-error">The media change could not be completed.</p>}{query.saved&&<p className="notice" role="status">Media saved. Assign photos to an entry to show them on the website.</p>}
 {!error&&available.length>0&&<details className="notice"><summary>Reuse website photos ({available.length})</summary>
 <p>Choose a verified photo to make it available in room, hero and page editors. This does not change the gallery or the original file.</p>
 <div className="room-grid">{available.map(image=><form key={image.src} action={registerPhoto}>
 <HotelPhoto image={image} className="media-preview"/><p>{image.alt}</p>
 <button className="button dark" name="src" value={image.src}>Add to library</button>
 </form>)}</div></details>}
 <MediaUpload action={upload} categories={categories}/> {query.cleanup&&<p role="alert">The media record was removed. An administrator needs to clean up the orphaned storage object.</p>}
 {error?<p role="alert">Media could not load.</p>:!data?.length?<p className="notice">No managed images. Import the approved local photographs or upload new ones.</p>:<div className="room-grid">{data.map(item=><article key={item.id}><HotelPhoto image={{src:item.src,alt:item.alt,position:item.focal_x+'% '+item.focal_y+'%'}} className="media-preview"/><form action={updateMedia.bind(null,item.id)} className="form-grid"><label className="wide">Alt text<input name="alt" defaultValue={item.alt} minLength={3} maxLength={220} required/></label><label>Horizontal focus %<input type="number" name="x" min="0" max="100" defaultValue={item.focal_x} required/></label><label>Vertical focus %<input type="number" name="y" min="0" max="100" defaultValue={item.focal_y} required/></label><label>Category<select name="category" defaultValue={item.category}>{categories.map(category=><option key={category}>{category}</option>)}</select></label><button className="button dark">Save image</button></form><details className="notice"><summary>Delete unused image</summary><form action={deleteMedia.bind(null,item.id)}><button className="button outline">Confirm deletion</button></form></details></article>)}</div>}</>;
}



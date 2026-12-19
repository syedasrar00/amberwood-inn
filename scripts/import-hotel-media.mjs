import {readFile} from 'node:fs/promises';
import {createClient} from '@supabase/supabase-js';

const {NEXT_PUBLIC_SUPABASE_URL:url,SUPABASE_SECRET_KEY:key}=process.env;
if (!url||!key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY before importing.');
const approve=process.argv.includes('--publish-gallery');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const photos=JSON.parse(await readFile('data/media.json','utf8'));
for (const [index,photo] of photos.entries()){
 const path='initial/'+photo.category+'/'+photo.name+'.webp';
 const store=db.storage.from('hotel-media');
 const body=await readFile('public'+photo.src);
 const result=await store.upload(path,body,{upsert:true,contentType:'image/webp'});
 if(result.error)throw new Error('Storage rejected '+path);
 const [focal_x,focal_y]=photo.position.split(' ').map(value=>Number.parseInt(value,10));
 const {data,error}=await db.from('media_assets').upsert({storage_path:path,src:store.getPublicUrl(path).data.publicUrl,alt:photo.alt,category:photo.category,focal_x,focal_y,width:720,height:1280,published:approve},{onConflict:'storage_path',ignoreDuplicates:true}).select('id').maybeSingle();
 if(error)throw new Error('Database rejected '+path);
 if(approve){
  const existing=data??(await db.from('media_assets').select('id').eq('storage_path',path).single()).data;
  if(!existing)throw new Error('Missing media record for '+path);
  const published=await db.from('media_assets').update({published:true}).eq('id',existing.id);
  const linked=await db.from('gallery_items').upsert({slug:photo.category+'-'+photo.name,title:photo.alt,media_id:existing.id,published:true,display_order:index},{onConflict:'slug',ignoreDuplicates:true});
  if(published.error||linked.error)throw new Error('Gallery publication failed for '+path);
 }
 console.log(path);
}


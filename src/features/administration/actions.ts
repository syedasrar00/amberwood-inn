'use server';
import {images} from '../content/public';
import {reserved,builtins,inset} from '../content/layout';
import {validUpload} from '@/features/media/validation';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {z} from 'zod';
import sharp from 'sharp';
import {randomUUID} from 'node:crypto';
import {requireTeam} from '@/lib/auth';
import {privilegedClient} from '@/lib/supabase/server';
import {sendHotelEmail} from '@/lib/email';
import {modules,transitions} from './modules';
const uuid=z.uuid();

export async function saveModule(section:string,id:string|null,form:FormData){
 if(!Object.hasOwn(modules,section))redirect('/admin');
 const definition=modules[section];const {db}=await requireTeam(definition.admin);
 const path='/admin/'+section+(section==='rooms'?(id?'/'+id+'/edit':'/new'):'');
 const fail=()=>redirect(path+'?error=1'+(id&&section!=='rooms'?'&edit='+encodeURIComponent(id):''));
 if(definition.readonly||id&&!uuid.safeParse(id).success&&!definition.singleton)fail();
 const values:Record<string,unknown>={};
 for(const field of definition.fields){
  const raw=form.get(field.key);
  if(field.type==='checkbox'){values[field.key]=raw==='on';continue;}
  if(typeof raw!=='string'||raw.length>20000){fail();return;}
  const value=raw.trim();
  if(!value&&field.optional){values[field.key]=['body','seo_title','seo_description'].includes(field.key)?'':null;continue;}
  if(!value)fail();
  if(field.type==='number'){
   const number=Number(value);if(!Number.isFinite(number)||field.key!=='size_m2'&&!Number.isInteger(number)||number<(field.min??0)||number>(field.max??100000000))fail();
   values[field.key]=number;continue;
  }
  if(field.type==='json'){
   try {const parsed=JSON.parse(value);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error();values[field.key]=parsed;} catch {fail();}
   continue;
  }
  if(field.type==='media'&&value.startsWith('/images/')){
   const mediaId=await libraryPhoto(db,value);
   if(!mediaId)fail();
   values[field.key]=mediaId;
   continue;
  }
  if((field.type==='room'||field.type==='media')&&!uuid.safeParse(value).success)fail();
  if(field.type==='email'&&!z.email().safeParse(value).success)fail();
  if(field.type==='select'&&!field.choices?.includes(value))fail();
  if(field.type==='date'&&!/^\d{4}-\d{2}-\d{2}$/.test(value))fail();
  if(field.key==='slug'&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))fail();
  if(field.key==='timezone'){try {new Intl.DateTimeFormat('en',{timeZone:value});} catch {fail();}}
  if(field.key==='maps_url'&&!value.startsWith('https://'))fail();
  if(field.key==='maps_embed'&&!value.startsWith('https://www.google.com/maps/embed?'))fail();
  values[field.key]=value;
 }
 if(section==='pages'&&reserved.includes(String(values.slug)))fail();
 if(section==='content'&&['search','hero'].includes(String(values.slug)))fail();
 if(['hero','gallery'].includes(section)&&values.published&&!values.media_id)fail();
 const result=section==='availability'?await db.rpc('add_availability_block',{p_data:values}):definition.singleton?await db.from(definition.table).update(values).eq('id',true):id?await db.from(definition.table).update(values).eq('id',id):await db.from(definition.table).insert(values);
 if(result.error)fail();
 revalidatePath('/', 'layout');
 redirect('/admin/'+section+'?saved=1');
}
export async function removeBlock(id:string){
 const {db}=await requireTeam();
 const {error}=await db.rpc('remove_availability_block',{p_id:uuid.parse(id)});
 redirect('/admin/availability?'+(error?'error=1':'saved=1'));
}
export async function transition(id:string,current:string,form:FormData){
 const {db}=await requireTeam();
 const status=form.get('status');
 if(!uuid.safeParse(id).success||typeof status!=='string'||!transitions[current]?.includes(status))redirect('/admin/reservations');
 const {error}=await db.rpc('transition_reservation',{p_id:id,p_status:status});
 if(error)redirect('/admin/reservations/'+id+'?error=1');
 if(status==='confirmed'||status==='cancelled'){
  const {data}=await db.from('reservations').select('email,reference').eq('id',id).single();
  if(data)await sendHotelEmail(status,data.email,'Amberwood Inn reservation '+data.reference,'Your reservation '+data.reference+' is '+status+'.',{reservation_id:id});
 }
 redirect('/admin/reservations/'+id+'?saved=1');
}
export async function note(id:string,form:FormData){
 const {db}=await requireTeam();
 const body=z.string().trim().min(1).max(2500).safeParse(form.get('body'));
 if(!uuid.safeParse(id).success||!body.success)redirect('/admin/reservations');
 const {error}=await db.from('reservation_notes').insert({reservation_id:id,body:body.data});
 redirect('/admin/reservations/'+id+'?'+(error?'error=1':'saved=1'));
}
export async function upload(form:FormData){
 const result=await storeImages(form);
 redirect('/admin/media?'+(result?'saved=1':'error=1'));
}
export async function uploadOne(form:FormData){
 if(form.getAll('images').length!==1)return null;
 return storeImages(form);
}
async function storeImages(form:FormData){
 const {db}=await requireTeam(true);
 const files=form.getAll('images');
 const alt=z.string().trim().min(3).max(220).safeParse(form.get('alt'));
 const category=z.enum(['hotel','rooms','garden','interiors','seasonal']).safeParse(form.get('category'));
 let result=null;
 if(!alt.success||!category.success||!validUpload(files)){return null;}

 const prepared:{buffer:Buffer;width:number;height:number}[]=[];
 for(const file of files){

  try {
   const input=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:24000000});
   const metadata=await input.metadata();
   if(!metadata.format||!['jpeg','png','webp'].includes(metadata.format))throw new Error();
   const {data,info}=await input.rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer({resolveWithObject:true});
   prepared.push({buffer:data,width:info.width,height:info.height});
  } catch {return null;}
 }
 for(const image of prepared){
  const path=category.data+'/'+randomUUID()+'.webp';
  const store=db.storage.from('hotel-media');
  if((await store.upload(path,image.buffer,{contentType:'image/webp'})).error)return null;
  const {data,error}=await db.from('media_assets').insert({storage_path:path,src:store.getPublicUrl(path).data.publicUrl,alt:alt.data,category:category.data,width:image.width,height:image.height,published:true}).select('id,src,alt').single();
  if(error){await store.remove([path]);return null;}
  result={id:String(data.id),src:String(data.src),label:String(data.alt)};
 }
 revalidatePath('/admin/media');return result;
}
export async function updateMedia(id:string,form:FormData){
 const {db}=await requireTeam(true);
 const parsed=z.object({alt:z.string().trim().min(3).max(220),x:z.coerce.number().int().min(0).max(100),y:z.coerce.number().int().min(0).max(100),category:z.enum(['hotel','rooms','garden','interiors','seasonal'])}).safeParse(Object.fromEntries(form));
 if(!parsed.success||!uuid.safeParse(id).success)redirect('/admin/media?error=1');
 const {error}=await db.from('media_assets').update({alt:parsed.data.alt,focal_x:parsed.data.x,focal_y:parsed.data.y,category:parsed.data.category}).eq('id',id);
 revalidatePath('/','layout');redirect('/admin/media?'+(error?'error=1':'saved=1'));
}
export async function retryEmail(id:string,kind:string){
 const {db}=await requireTeam(true);
 if(!uuid.safeParse(id).success||!['confirmed','cancelled','acknowledgement','new-reservation'].includes(kind))redirect('/admin/reservations');
 const {data}=await db.from('reservations').select('email,reference,status').eq('id',id).maybeSingle();
 if(!data||(['confirmed','cancelled'].includes(kind)&&data.status!==kind))redirect('/admin/reservations/'+id+'?error=1');
 const {data:privateSettings}=await privilegedClient()?.from('hotel_private_settings').select('notification_email').maybeSingle()??{};
 const to=kind==='new-reservation'?privateSettings?.notification_email:data.email;
 const body=kind==='acknowledgement'?'Your reservation enquiry has been received. Our team will contact you to finalize your stay.':kind==='new-reservation'?'A reservation enquiry is ready to review in the administration portal.':'Your reservation '+data.reference+' is '+kind+'.';
 await sendHotelEmail(kind,to,'Amberwood Inn '+data.reference,body,{reservation_id:id});
 redirect('/admin/reservations/'+id);
}
export async function teamRole(form:FormData){
 const {user}=await requireTeam(true);
 const input=z.object({id:z.uuid(),role:z.enum(['admin','staff'])}).safeParse(Object.fromEntries(form));
 if(!input.success||input.data.id===user.id)redirect('/admin/users?error=1');
 const db=privilegedClient();
 const result=await db?.from('profiles').upsert(input.data);
 if(!result||result.error)redirect('/admin/users?error=1');
 await db?.from('audit_logs').insert({actor_id:user.id,action:'ROLE ASSIGNMENT',target:'profiles:'+input.data.id});
 redirect('/admin/users?saved=1');
}



export async function deleteMedia(id:string){
 const {db}=await requireTeam(true);
 if(!uuid.safeParse(id).success)redirect('/admin/media?error=1');
 const {data,error}=await db.from('media_assets').delete().eq('id',id).select('storage_path').single();
 if(error)redirect('/admin/media?error=1');
 if(data.storage_path&&(await db.storage.from('hotel-media').remove([data.storage_path])).error)redirect('/admin/media?cleanup=1');
 revalidatePath('/','layout');
 redirect('/admin/media?saved=1');
}



export async function saveLayout(version:string,form:FormData){
 const {db}=await requireTeam(true);
 const fail=()=>redirect('/admin/layout?error=1');
 const [hotel,rows]=await Promise.all([db.from('hotel_settings').select('sections,updated_at').single(),db.from('site_sections').select('slug').neq('slug',inset)]);
 if(hotel.error||rows.error||hotel.data.updated_at!==version)return fail();
 const allowed=new Set([...Object.keys(builtins),...rows.data.map(row=>String(row.slug))]);
 const order=form.getAll('order').map(String);
 const visible=new Set(form.getAll('visible').map(String));
 if(order.length!==allowed.size||new Set(order).size!==allowed.size||order.some(key=>!allowed.has(key)))return fail();
 const sections={...hotel.data.sections,homeOrder:order,homeHidden:order.filter(key=>!visible.has(key)),dining:form.has('dining'),experiences:form.has('experiences')};
 const result=await db.from('hotel_settings').update({sections,updated_at:new Date().toISOString()}).eq('id',true).eq('updated_at',version).select('id').single();
 if(result.error)return fail();
 revalidatePath('/','layout');
 redirect('/admin/layout?saved=1');
}
export async function removeEntry(section:string,id:string){
 const {db}=await requireTeam(true);
 if(!Object.hasOwn(modules,section)||(section!=='rooms'&&!modules[section].fields.some(field=>field.key==='title'))||!uuid.safeParse(id).success)redirect('/admin');
 const draft=db.from(modules[section].table).delete().eq('id',id).eq('published',false);
 if(section==='rooms')draft.eq('slug','sample-guest-room').eq('inventory',0);
 const {error}=await draft.select('id').single();
 revalidatePath('/','layout');
 redirect('/admin/'+section+(error?'?error=1':'?saved=1'));
}

async function libraryPhoto(db:Awaited<ReturnType<typeof requireTeam>>['db'],src:string){
 const image=images.find(item=>item.src===src);
 if(!image)return null;
 const existing=await db.from('media_assets').select('id').eq('src',src).maybeSingle();
 if(existing.data)return existing.data.id;
 const [focal_x,focal_y]=image.position.split(' ').map(value=>parseInt(value,10));
 const {width,height}=await sharp('public'+image.src).metadata();
 const {data}=await db.from('media_assets').insert({src,category:image.category,alt:image.alt,focal_x,focal_y,width,height,published:true}).select('id').single();
 return data?.id;
}
export async function registerPhoto(form:FormData){
 const {db}=await requireTeam(true);
 const id=await libraryPhoto(db,String(form.get('src')));
 revalidatePath('/admin','layout');
 redirect('/admin/media?'+(id?'saved=1':'error=1'));
}

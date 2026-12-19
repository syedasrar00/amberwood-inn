'use server';

import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {requireTeam} from '@/lib/auth';
import {modules} from './modules';

const request=z.object({
 section:z.enum(['rooms','pricing','amenities','gallery','content','pages','hero','experiences','dining','testimonials','faqs','enquiries','media','availability']),
 id:z.uuid(),
 version:z.iso.datetime({offset:true}),
 confirm:z.literal('yes')
});

export async function deleteRecord(_:string,form:FormData):Promise<string>{
 const input=request.safeParse(Object.fromEntries(form));
 if(!input.success)return 'Invalid deletion request. Reload the page and try again.';
 const {section,id,version}=input.data;
 const {db}=await requireTeam(section!=='availability');
 const path='/admin/'+section;
 if(section==='availability'){
  const {error}=await db.rpc('remove_availability_block',{p_id:id});
  if(error)return 'The availability block could not be removed.';
 }else{
  const media=section==='media';
  const table=media?'media_assets':modules[section].table;
  const deletion=db.from(table).delete().eq('id',id).eq('updated_at',version);
  if(section==='enquiries')deletion.eq('resolved',true);
  const {data,error}=await deletion.select(media?'id,storage_path':'id').maybeSingle();
  if(error){
   if(error.code==='23503'){
    if(section==='rooms')return 'This room has linked records. Check pricing, availability blocks, gallery and amenities. Archive rooms with booking history instead.';
    if(section==='amenities')return 'Remove this amenity from its rooms first.';
    if(media)return 'This image is still assigned to a room or website entry. Replace it there first.';
   }
   if(media&&error.message.includes('hotel brand'))return 'Replace this image in hotel branding first.';
   return 'Deletion failed. Check your access or try again later.';
  }
  if(!data)return 'This record changed or has already been removed. Reload to see the current version.';
  if(media&&'storage_path' in data&&typeof data.storage_path==='string'){
   const result=await db.storage.from('hotel-media').remove([data.storage_path]);
   if(result.error){
    revalidatePath('/','layout');
    redirect('/admin/media?cleanup=1');
   }
  }
 }
 revalidatePath('/','layout');
 redirect(path+'?deleted=1');
}

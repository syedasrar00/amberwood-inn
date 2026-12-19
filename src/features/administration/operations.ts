'use server';
import {createHash} from 'node:crypto';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {z} from 'zod';
import {requireTeam} from '@/lib/auth';
import {guestSchema,reservationSchema,staySchema} from '@/features/reservations/validation';

export async function saveAssociations(room:string,form:FormData){
 const {db}=await requireTeam(true);
 const pathname='/admin/rooms/'+z.uuid().parse(room)+'/edit';
 const selected=z.array(z.uuid()).max(30).safeParse(form.getAll('amenity'));
 const media=z.array(z.uuid()).max(20).safeParse(form.getAll('media').filter(Boolean));
 if(!selected.success||!media.success)redirect(pathname+'?error=1');
 const {error}=await db.rpc('set_room_associations',{p_room:room,p_media:[...new Set(media.data)],p_amenities:selected.data});
 revalidatePath('/','layout');
 redirect(pathname+'?'+(error?'error=1':'saved=1'));
}
export async function manualBooking(form:FormData){
 const {db}=await requireTeam();
 const values=reservationSchema.safeParse({...Object.fromEntries(form),website:''});
 if(!values.success)redirect('/admin/reservations/new?error=1');
 const {data,error}=await db.rpc('save_offline_booking',{p_data:values.data,p_hash:createHash('sha256').update(JSON.stringify(values.data)).digest('hex')});
 if(error||!data?.id)redirect('/admin/reservations/new?error=1');
 redirect('/admin/reservations/'+data.id+'?saved=1');
}
export async function updateGuest(id:string,form:FormData){
 const {db}=await requireTeam();
 const values=guestSchema.safeParse(Object.fromEntries(form));
 if(!z.uuid().safeParse(id).success||!values.success)redirect('/admin/reservations/'+id+'?error=1');
 const {error}=await db.rpc('update_reservation_guest',{p_id:id,p_data:values.data});
 redirect('/admin/reservations/'+id+'?'+(error?'error=1':'saved=1'));
}
export async function reviseStay(id:string,form:FormData){
 const {db}=await requireTeam();
 const values=staySchema.safeParse(Object.fromEntries(form));
 if(!z.uuid().safeParse(id).success||!values.success)redirect('/admin/reservations/'+id+'?error=1');
 const {error}=await db.rpc('revise_hotel_stay',{p_id:id,p_stay:values.data});
 redirect('/admin/reservations/'+id+'?'+(error?'error=1':'saved=1'));
}



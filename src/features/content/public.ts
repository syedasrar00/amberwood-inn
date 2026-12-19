import {cache} from 'react';
import {publicClient} from '@/lib/supabase/server';
import photos from '../../../data/media.json';

export const images=photos;
export type Photo={src:string;alt:string;position:string;category?:string};
export type Media={src:string;alt:string;focal_x:number;focal_y:number;category?:string};
export type Room={id:string;slug:string;name:string;description:string;bed_type:string;size_m2:number|null;capacity:number;inventory:number;base_price:number;featured:boolean;cover:Media|null;room_images?:{display_order:number;media:Media|null}[];room_amenities?:{amenity:{title:string}|null}[]};
export type Entry={slug:string;title:string;body:string;media:Media|null;seo_title:string|null;seo_description:string|null};
export function photo(media:Media):Photo {
 return {src:media.src,alt:media.alt,position:media.focal_x+'% '+media.focal_y+'%',category:media.category};
}
export const settings=cache(async()=>{
 const fallback={name:'Amberwood Inn',tagline:'Where Every Stay Feels Like Home',currency:'INR',timezone:'Asia/Kolkata',address:'',phone:'',email:'',whatsapp:'',maps_url:'',maps_embed:'',logo:'',favicon:'',branding:{} as Record<string,string>,sections:{} as import('./layout').LayoutSettings,social_links:{} as Record<string,string>};
 const {data}=await publicClient()?.from('hotel_settings').select('*').maybeSingle() ?? {};
 return {...fallback,...data} as typeof fallback;
});
export const entries=cache(async (table:string):Promise<Entry[]>=>{
 const {data}=await publicClient()?.from(table).select('slug,title,body,seo_title,seo_description,media:media_assets(src,alt,focal_x,focal_y,category)').eq('published',true).order('display_order').order('slug') ?? {};
 return (data ?? []) as unknown as Entry[];
});
export const rooms=cache(async ():Promise<Room[]>=>{
 const {data}=await publicClient()?.from('room_types').select('*,cover:media_assets!cover_id(src,alt,focal_x,focal_y),room_images(display_order,media:media_assets(src,alt,focal_x,focal_y)),room_amenities(amenity:amenities(title))').eq('published',true).eq('archived',false).order('name') ?? {};
 return (data ?? []) as unknown as Room[];
});
export function money(amount:number,currency='INR'){
 return new Intl.NumberFormat('en-IN',{style:'currency',currency}).format(amount/100);
}

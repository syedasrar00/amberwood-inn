import type {Metadata} from 'next';
import {entries,images,settings,type Entry,type Photo,type Room} from './public';
import {pageDefaults,resolveSlides} from './placements';
import {isHotelUpload} from '../media/source';

export const origin=new URL(process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000').origin;
export const absolute=(path:string)=>new URL(path,origin).href;
export const hotelId=absolute('/#hotel');
export const preview=process.env.VERCEL_ENV==='preview';
export {sample} from './layout';
import {sample} from './layout';
export const jsonLd=(data:unknown)=>JSON.stringify(data).replace(/</g,'\\u003c');

export function imageUrl(image?:Pick<Photo,'src'|'alt'>|null){
 if(!image||/^Sample only\s*-/i.test(image.alt))return undefined;
 if(isHotelUpload(image.src))return image.src;
 if(image.src.startsWith('/images/')&&!image.src.includes('..'))return absolute(image.src);
}

export function roomPhotos(room:Room){
 const media=[room.cover,...(room.room_images??[]).slice().sort((a,b)=>a.display_order-b.display_order).map(row=>row.media)];
 return [...new Set(media.map(imageUrl).filter((url):url is string=>Boolean(url)))];
}

export function snippet(input:string){
 const text=input.trim().replace(/\s+/g,' ');
 return text.length<=160?text:text.slice(0,157).replace(/\s+\S*$/,'')+'...';
}

type Options={path:string;name:string;heading:string;description:string;image?:Pick<Photo,'src'|'alt'>|null;hidden?:boolean};
export function searchMetadata({path,name,heading,description,image,hidden=false}:Options):Metadata{
 const title=heading.toLowerCase().includes(name.toLowerCase())?heading:heading+' | '+name;
 const url=absolute(path);
 const cover=imageUrl(image)?image!:images[0];
 const cards=[{url:imageUrl(cover)!,alt:cover.alt}];
 return {
  title:{absolute:title},description,alternates:{canonical:url},
  robots:preview||hidden?{index:false,follow:false}:{index:true,follow:true,googleBot:{'max-image-preview':'large'}},
  openGraph:{type:'website',siteName:name,title,description,url,images:cards},
  twitter:{card:'summary_large_image',title,description,images:cards}
 };
}

const descriptions:Record<string,string>={
 rooms:'Explore room photos, sleeping arrangements and guest capacity. Compare nightly rates and send your preferred dates to the hotel.',
 gallery:'Browse photos of the guest rooms, garden and interiors at the inn before planning your stay.',
 contact:'Contact the hotel about arrival times, room preferences or an upcoming stay. Send a message directly to the team.',
 reservation:'Choose your travel dates and guest count to request room availability and rates. The hotel will follow up to confirm your stay.',
 about:'Get to know the inn through photographs of the garden, guest rooms and shared spaces.',
 amenities:'Explore the amenities and surroundings at the inn and contact the hotel about specific needs for your stay.',
 experiences:'Explore activities and local experiences shared by the hotel and plan your visit.',
 dining:'Explore dining options at the inn and contact the team about your preferences.',
 'privacy-policy':'Learn how the hotel uses contact details and reservation enquiries and how to request changes to your information.',
 'terms-and-conditions':'Read the booking terms and conditions before sending a reservation enquiry.',
 'cancellation-policy':'Review the hotel cancellation policy before changing or cancelling a stay.'
};

export async function pageMetadata(slug:string,heading:string,content?:Entry){
 const hotel=await settings();
 const title=content?.seo_title?.trim()||content?.title||heading;
 const fallback=Object.hasOwn(descriptions,slug)?descriptions[slug]:'Read about '+title+' at '+hotel.name+'.';
 return searchMetadata({path:'/'+slug,name:hotel.name,heading:title,
  description:content?.seo_description?.trim()||snippet(content?.body||'')||fallback,
  image:content?.media||pageDefaults[slug]?.image,hidden:sample(slug)});
}

export async function homeMetadata(){
 const [hotel,slides,sections]=await Promise.all([settings(),entries('hero_slides'),entries('site_sections')]);
 const first=hotel.sections.homeHidden?.includes('hero')?undefined:resolveSlides(hotel,slides)[0];
 const intro=sections.find(row=>row.slug==='introduction');
 return searchMetadata({path:'/',name:hotel.name,
  heading:intro?.seo_title?.trim()||hotel.name+' | Rooms, Photos & Reservations',
  description:intro?.seo_description?.trim()||'Explore '+hotel.name+' through room and garden photos, compare accommodation options and enquire about rates for your travel dates.',
  image:first?.image});
}

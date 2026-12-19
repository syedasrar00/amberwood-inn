import Link from 'next/link';
import {Masthead} from '@/components/public/masthead';
import type {Metadata} from 'next';
import {RoomCard} from '@/components/public/room-card';
import {PageHead} from '@/components/public/page-head';
import {HotelPhoto} from '@/components/public/photo';
import {images,rooms,settings,entries,photo} from '@/features/content/public';
async function headerContent(){return (await entries('pages')).find(item=>item.slug==='rooms')}
export async function generateMetadata():Promise<Metadata>{const content=await headerContent();return {title:content?.seo_title||content?.title||'Rooms & Suites',description:content?.seo_description||undefined,alternates:{canonical:'/rooms'}}}
export default async function Rooms({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const content=await headerContent();
 const [query,options,hotel]=await Promise.all([searchParams,rooms(),settings()]);
 const filtered=options.filter(room=>(!query.guests||room.capacity>=Number(query.guests))&&(!query.price||room.base_price<=Number(query.price)*100));
 if(query.sort==='low')filtered.sort((a,b)=>a.base_price-b.base_price);
 if(query.sort==='high')filtered.sort((a,b)=>b.base_price-a.base_price);
 return <>{content?.media?<Masthead label='Amberwood Inn' title={content.title} description={content.body} image={photo(content.media)}/>: <PageHead title={content?.title||'Rooms & Suites'} description={content?.body??'Thoughtfully designed spaces for a restful stay.'}/>}<section className="wrap section">{options.length>0?<><form className="filters"><label className="field">Guests<input name="guests" type="number" min="1" defaultValue={query.guests}/></label><label className="field">Maximum nightly price ({hotel.currency})<input name="price" type="number" min="0" defaultValue={query.price}/></label><label className="field">Sort<select name="sort" defaultValue={query.sort}><option value="">Room name</option><option value="low">Price low to high</option><option value="high">Price high to low</option></select></label><button className="button dark">Apply filters</button></form><div className="room-grid">{filtered.map(room=><RoomCard key={room.id} room={room} currency={hotel.currency}/>)}</div>{!filtered.length&&<p>No rooms match these filters.</p>}</>:<><p className="notice">Contact the hotel for room options and current rates.</p><Link className="button dark" href="/reservation#stay-details">Ask about availability</Link><div className="room-preview">{images.slice(3,6).map(image=><HotelPhoto key={image.src} image={image}/>)}</div></>}</section></>;
}



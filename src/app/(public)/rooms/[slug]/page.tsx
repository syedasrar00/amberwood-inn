import {absolute,hotelId,jsonLd,roomPhotos,sample,searchMetadata,snippet} from '@/features/content/seo';
import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {randomUUID} from 'node:crypto';
import {Masthead} from '@/components/public/masthead';
import {Reveal} from '@/components/animations/reveal';
import {BedDouble,Maximize,Users} from 'lucide-react';
import {Gallery} from '@/components/public/gallery';
import {EnquiryForm} from '@/components/public/enquiry-form';
import {money,photo,rooms,settings} from '@/features/content/public';
import {hotelDate} from '@/features/reservations/validation';
import {whatsapp} from '@/lib/whatsapp';

type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const room=(await rooms()).find(option=>option.slug===slug);
 if(!room)notFound();
 const hotel=await settings();
 return searchMetadata({path:'/rooms/'+room.slug,name:hotel.name,heading:room.name,description:snippet(room.description),image:room.cover||room.room_images?.find(row=>row.media)?.media,hidden:sample(room.slug)});
}
export default async function RoomPage({params}:Props){
 const [{slug},options,hotel]=await Promise.all([params,rooms(),settings()]);
 const room=options.find(option=>option.slug===slug);
 if(!room)notFound();
 const media=[...(room.cover?[room.cover]:[]),...(room.room_images??[]).sort((a,b)=>a.display_order-b.display_order).flatMap(item=>item.media?[item.media]:[])];
 const photos=Array.from(new Map(media.map(item=>[item.src,photo(item)])).values());
 const chat=whatsapp(hotel.whatsapp,'Hello Amberwood Inn, I would like to enquire about '+room.name+'.');
 const url=absolute('/rooms/'+room.slug);
 const schema=jsonLd({'@context':'https://schema.org','@graph':[
  {'@type':'HotelRoom','@id':url+'#room',url,name:room.name,description:room.description,image:roomPhotos(room),containedInPlace:{'@id':hotelId},bed:room.bed_type,occupancy:{'@type':'QuantitativeValue',maxValue:room.capacity}},
  {'@type':'BreadcrumbList',itemListElement:[['Home',absolute('/')],['Rooms & Suites',absolute('/rooms')],[room.name,url]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}
 ]});
 return <>{!sample(room.slug)&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:schema}}/>}<Masthead title={room.name} label="Rooms & Suites" image={photos[0]} action={{href:'#room-enquiry',label:'Enquire about this room'}} secondary={{href:'/rooms',label:'View all rooms'}}/><section className="wrap section"><nav className="room-breadcrumb" aria-label="Breadcrumb"><Link className="underline" href="/">Home</Link> / <Link className="underline" href="/rooms">Rooms & Suites</Link> / {room.name}</nav>
 <div className="guest-layout room-detail"><div><Reveal><p className="eyebrow"><span/>The room</p><h2>Inside {room.name}</h2><p className="prose">{room.description}</p></Reveal>{photos.length>0&&<div className="room-detail-gallery"><Gallery images={photos} filters={false}/></div>}</div>
 <aside className="contact-directory" aria-label="Room details"><h2>At a glance</h2><ul><li><BedDouble size={19}/>{room.bed_type}</li><li><Users size={19}/>Up to {room.capacity} guests</li>{room.size_m2&&<li><Maximize size={19}/>{room.size_m2} m²</li>}</ul><p>From <strong>{money(room.base_price,hotel.currency)}</strong> per night, before applicable taxes.</p>
 {!!room.room_amenities?.length&&<ul className="amenity-list">{room.room_amenities.flatMap((item,i)=>item.amenity?[<li key={i}>{item.amenity.title}</li>]:[])}</ul>}
 </aside></div><div className="guest-panel room-enquiry" id="room-enquiry"><h2>Enquire about your stay</h2><EnquiryForm options={[room]} defaults={{room:room.id}} today={hotelDate(hotel.timezone)} idempotency={randomUUID()}/><p className="actions">{chat&&<a className="text-link" href={chat}>Ask about this room on WhatsApp</a>}{hotel.email&&<a className="text-link" href={'mailto:'+hotel.email+'?subject='+encodeURIComponent('Room enquiry: '+room.name)}>Email enquiry</a>}</p></div>
 {options.length>1&&<><h2>Other accommodation.</h2>{options.filter(option=>option.id!==room.id).slice(0,3).map(option=><p key={option.id}><Link className="text-link" href={'/rooms/'+option.slug}>{option.name}</Link></p>)}</>}</section></>;
}


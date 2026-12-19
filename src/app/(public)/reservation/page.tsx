import {randomUUID} from 'node:crypto';
import type {Metadata} from 'next';
import {Masthead} from '@/components/public/masthead';
import {ContactDirectory} from '@/components/public/contact-directory';
import {EnquiryForm} from '@/components/public/enquiry-form';
import {images,rooms,settings,entries,photo} from '@/features/content/public';
import {whatsapp} from '@/lib/whatsapp';
import {hotelDate} from '@/features/reservations/validation';
async function headerContent(){return (await entries('pages')).find(item=>item.slug==='reservation')}
export async function generateMetadata():Promise<Metadata>{const content=await headerContent();return {title:content?.seo_title||content?.title||'Book Your Stay',description:content?.seo_description||undefined,alternates:{canonical:'/reservation'}}}
export default async function Reservation({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const content=await headerContent();
 const [values,options,hotel]=await Promise.all([searchParams,rooms(),settings()]);
 const defaults=Object.fromEntries(Object.entries(values).filter((item):item is [string,string]=>typeof item[1]==='string'));
 const chat=whatsapp(hotel.whatsapp,'Hello Amberwood Inn, I would like to enquire about a stay.');
 return <><Masthead title={content?.title||'Book Your Stay'} label={hotel.name} image={content?.media?photo(content.media):images[1]} description={content?.body??'Share your dates and guest details. Our team will confirm availability and help finalize your stay.'} action={{href:'#stay-details',label:'Start your enquiry'}} secondary={{href:'/rooms',label:'Explore rooms'}}/>
 <section id="stay-details" className="wrap section guest-layout"><div className="guest-panel"><p className="eyebrow"><span/>Reservation enquiry</p><h2>Your stay details</h2>{options.length?<EnquiryForm options={options} defaults={defaults} today={hotelDate(hotel.timezone)} idempotency={randomUUID()}/>:<><p className="notice">Online rates are unavailable. Send your dates to the hotel to ask about rooms and prices. This request does not reserve a room.</p><EnquiryForm availability defaults={defaults} today={hotelDate(hotel.timezone)}/></>}</div><ContactDirectory hotel={hotel} chat={chat} title="Reservation assistance"/></section></>;
}


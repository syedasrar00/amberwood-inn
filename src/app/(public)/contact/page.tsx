import {pageMetadata} from '@/features/content/seo';
import {pageDefaults} from '@/features/content/placements';
import type {Metadata} from 'next';
import {Masthead} from '@/components/public/masthead';
import {ContactDirectory} from '@/components/public/contact-directory';
import {EnquiryForm} from '@/components/public/enquiry-form';
import {entries,settings,photo} from '@/features/content/public';
import {whatsapp} from '@/lib/whatsapp';
async function headerContent(){return (await entries('pages')).find(item=>item.slug==='contact')}
export async function generateMetadata():Promise<Metadata>{return pageMetadata('contact','Contact',await headerContent())}
export default async function Contact(){
 const content=await headerContent();
 const base=pageDefaults.contact;
 const [hotel,faqs]=await Promise.all([settings(),entries('faqs')]);
 const chat=whatsapp(hotel.whatsapp,'Hello Amberwood Inn, I would like to get in touch.');
 const map=hotel.maps_embed?.startsWith('https://www.google.com/maps/embed?')?hotel.maps_embed:null;
 return <><Masthead title={content?.title||base.title} label="Get in touch" description={content?.body??base.body} image={content?.media?photo(content.media):base.image} action={{href:'#write-to-us',label:'Write to us'}} secondary={hotel.phone?{href:'tel:'+hotel.phone,label:'Call the inn'}:undefined}/>
 <section id="write-to-us" className="wrap section guest-layout"><div className="guest-panel"><p className="eyebrow"><span/>Contact form</p><h2>How can we help?</h2><EnquiryForm contactOnly/></div><ContactDirectory hotel={hotel} chat={chat}/></section>
 {map&&<section className="wrap"><iframe src={map} title="Amberwood Inn location on Google Maps" loading="lazy" className="w-full h-80" referrerPolicy="no-referrer-when-downgrade" /></section>}{faqs.length>0&&<section className="wrap section"><h2>Frequently asked questions</h2>{faqs.map(item=><details key={item.slug} className="notice"><summary>{item.title}</summary><p>{item.body}</p></details>)}</section>}</>;
}



import {customPage} from '@/features/content/layout';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {PageHead} from '@/components/public/page-head';
import {Masthead} from '@/components/public/masthead';
import {Reveal} from '@/components/animations/reveal';
import {HotelPhoto} from '@/components/public/photo';
import {entries,images,photo,settings} from '@/features/content/public';

const titles:Record<string,string>={about:'About Amberwood Inn',amenities:'Amenities',experiences:'Experiences',dining:'Dining','privacy-policy':'Privacy Policy','terms-and-conditions':'Booking Terms','cancellation-policy':'Cancellation Policy'};
type Props={params:Promise<{page:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {page}=await params;const content=(await entries('pages')).find(item=>item.slug===page);
 return {title:content?.seo_title||content?.title||(Object.hasOwn(titles,page)?titles[page]:null)||'Page unavailable',description:content?.seo_description||undefined,alternates:{canonical:'/'+page}};
}
export default async function ContentPage({params}:Props){
 const {page}=await params;
 if(!Object.hasOwn(titles,page)&&!customPage(page))notFound();
 const [pages,hotel]=await Promise.all([entries('pages'),settings()]);
 const pageContent=pages.find(item=>item.slug===page);
 const list=['amenities','experiences','dining'].includes(page)?await entries(page==='dining'?'dining_venues':page):[];
 if((page==='experiences'||page==='dining')&&(!list.length||hotel.sections[page]===false))notFound();
 if(page==='experiences'||page==='dining'){
  const cover=pageContent?.media||list.find(item=>item.media)?.media;
  return <><Masthead title={pageContent?.title||titles[page]} label={hotel.name} description={pageContent?.body} image={cover?photo(cover):undefined} action={{href:'#discover',label:page==='dining'?'Explore dining':'Explore experiences'}} secondary={{href:'/reservation',label:'Book your stay'}}/>
  <section id="discover" className="wrap section story-list">{list.map(item=><article key={item.slug} className={'story'+(item.media?' has-photo':'')}>
   {item.media&&<Reveal className="story-image"><HotelPhoto image={photo(item.media)}/></Reveal>}
   <Reveal className="story-copy"><h2>{item.title}</h2><p className="prose">{item.body}</p></Reveal>
  </article>)}</section></>;
 }
 if(page==='privacy-policy'&&!pageContent)return <><PageHead title={titles[page]}/><section className="wrap section prose"><p>We use the contact and stay details you enter to respond to your enquiry and arrange your stay. The reservation and contact forms store the information you submit. If email notifications are enabled, the details needed to send the notification are processed by our email provider. Choosing WhatsApp opens a conversation with the hotel and shares information with WhatsApp when you send the message.</p><p>Contact the hotel to request access, correction or deletion of your enquiry information.</p></section></>;
 if(!pageContent&&!list.length&&!['about','amenities'].includes(page))notFound();
 return <><PageHead title={pageContent?.title||titles[page]}/><section className="wrap section">
 <div className={pageContent?.media||page==='about'||page==='amenities'?'editorial':''}><div className="prose">{pageContent?<p>{pageContent.body}</p>:page==='about'?<><h2>A Place to Feel at Home.</h2><p>Amberwood Inn brings together warm wooden interiors, landscaped gardens and spaces to pause between plans.</p></>:page==='amenities'&&!list.length?<><h2>Enjoy the Grounds.</h2><p>Take a seat beneath a parasol or spend a quiet moment on the garden lawn.</p></>:null}
 {list.map(item=><article key={item.slug}><h3>{item.title}</h3><p>{item.body}</p>{item.media&&<HotelPhoto image={photo(item.media)} className="content-photo"/>}</article>)}</div>
 {(pageContent?.media||page==='about'||page==='amenities')&&<HotelPhoto className="content-photo" image={pageContent?.media?photo(pageContent.media):page==='about'?images[2]:images[1]}/>}</div>
 </section></>;
}

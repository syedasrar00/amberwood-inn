import {absolute,hotelId,imageUrl,jsonLd} from '@/features/content/seo';
import {customPage} from '@/features/content/layout';
import type {CSSProperties} from 'react';
import Link from 'next/link';
import {MessageCircle} from 'lucide-react';
import {connection} from 'next/server';
import {entries,images,rooms,settings} from '@/features/content/public';
import {Header} from '@/components/public/header';
import {whatsapp} from '@/lib/whatsapp';

export default async function PublicLayout({children}:{children:React.ReactNode}) {
 await connection();
 const [hotel,experiences,dining,policies,accommodation]=await Promise.all([settings(),entries('experiences'),entries('dining_venues'),entries('pages'),rooms()]);
 const mediaPrefix=(process.env.NEXT_PUBLIC_SUPABASE_URL||'').replace(/\/$/,'')+'/storage/v1/object/public/hotel-media/';
 const approvedAsset=(value:string)=>Boolean(value&&((value.startsWith('/images/')&&!value.includes('..'))||value.startsWith(mediaPrefix)));
 const optional=[...(experiences.length&&hotel.sections.experiences!==false?[{href:'/experiences',label:'Experiences'}]:[]),...(dining.length&&hotel.sections.dining!==false?[{href:'/dining',label:'Dining'}]:[])];
 const chat=whatsapp(hotel.whatsapp,'Hello Amberwood Inn, I would like to enquire about a stay.');
 const schema=jsonLd({'@context':'https://schema.org','@graph':[
  {'@type':'Hotel','@id':hotelId,url:absolute('/'),name:hotel.name,description:hotel.tagline,
   image:imageUrl(images[0]),logo:approvedAsset(hotel.logo)?absolute(hotel.logo):undefined,
   address:hotel.address||undefined,telephone:hotel.phone||undefined,email:hotel.email||undefined,
   sameAs:Object.values(hotel.social_links||{}).filter(url=>typeof url==='string'&&url.startsWith('https://'))},
  {'@type':'WebSite','@id':absolute('/#website'),url:absolute('/'),name:hotel.name,publisher:{'@id':hotelId},inLanguage:'en'}
 ]});
 const colors=Object.fromEntries(Object.entries(hotel.branding||{}).filter(([key,value])=>['forest','deep','ivory','sand','walnut','gold'].includes(key)&&typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)).map(([key,value])=>['--'+key,value]));
 return <div className="public-site" style={colors as CSSProperties}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:schema}}/><a href="#main" className="skip">Skip to content</a><Header name={hotel.name} logo={approvedAsset(hotel.logo)?hotel.logo:undefined} rooms={accommodation.map(room=>({href:"/rooms/"+room.slug,label:room.name}))} optional={optional}/>{approvedAsset(hotel.favicon)&&<link rel="icon" href={hotel.favicon}/>}<main id="main">{children}</main>
 <footer className="site-footer"><div className="footer-grid wrap"><div><Link href="/" className="wordmark">{hotel.name}</Link><p>{hotel.tagline}</p></div><div><h2>Explore</h2><Link href="/about">About</Link><Link href="/rooms">Rooms & Suites</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Contact</Link>{policies.filter(item=>customPage(item.slug)).map(item=><Link href={'/'+item.slug} key={item.slug}>{item.title}</Link>)}</div><div><h2>Get in touch</h2>{!hotel.email&&!hotel.phone&&!chat&&<Link href="/contact#write-to-us">Send a message</Link>}{hotel.address&&<p>{hotel.address}</p>}{hotel.phone&&<a href={'tel:'+hotel.phone}>{hotel.phone}</a>}{hotel.email&&<a href={'mailto:'+hotel.email}>{hotel.email}</a>}{chat&&<a href={chat}>WhatsApp</a>}{Object.entries(hotel.social_links||{}).filter(([,url])=>typeof url==="string"&&url.startsWith("https://")).map(([label,url])=><a key={label} href={url}>{label}</a>)}</div></div><div className="footer-bottom wrap"><span>© {new Date().getFullYear()} {hotel.name}</span>{[['privacy-policy','Privacy Policy'],['terms-and-conditions','Booking Terms'],['cancellation-policy','Cancellation Policy']].filter(([slug])=>slug==='privacy-policy'||policies.some(item=>item.slug===slug)).map(([slug,label])=><Link href={'/'+slug} key={slug}>{label}</Link>)}</div></footer>
 {chat&&<a className="floating-chat" href={chat} aria-label="Chat with Amberwood Inn on WhatsApp"><MessageCircle/></a>}</div>;
}

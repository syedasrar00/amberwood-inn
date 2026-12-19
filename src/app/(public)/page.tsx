import {Fragment} from 'react';
import {arrange} from '@/features/content/layout';
import {HeroSlides} from '@/components/public/hero-slides';
import {RoomCard,TextLink} from '@/components/public/room-card';
import Link from 'next/link';
import {ArrowRight,CalendarDays,Leaf,MoveUpRight} from 'lucide-react';
import {entries,images,photo,rooms,settings} from '@/features/content/public';
import {HotelPhoto} from '@/components/public/photo';
import {Reveal} from '@/components/animations/reveal';
import {whatsapp} from '@/lib/whatsapp';

export default async function Home(){
 const [hotel,allRooms,sections,slides,amenities,gallery,testimonials,experiences,faqs]=await Promise.all([settings(),rooms(),entries('site_sections'),entries('hero_slides'),entries('amenities'),entries('gallery_items'),entries('testimonials'),entries('experiences'),entries('faqs')]);
 const section=(slug:string)=>sections.find(item=>item.slug===slug);
 const defaultTagline=hotel.tagline==='Where Every Stay Feels Like Home';
 const roomAction={href:'/rooms',label:'Explore Our Rooms'};
 const publishedSlides=slides.flatMap(slide=>slide.media?[{
  image:photo(slide.media),caption:slide.media.alt,label:hotel.name,title:slide.title,description:slide.body,action:roomAction,
 }]:[]);
 const heroSlides=publishedSlides.length?publishedSlides:[
  {image:images[0],caption:'The lawn at Amberwood Inn',label:'Welcome to '+hotel.name,title:defaultTagline?'Where Every Stay':hotel.tagline,accent:defaultTagline?'Feels Like Home.':undefined,description:'Discover warm hospitality, thoughtfully designed spaces and peaceful moments at Amberwood Inn.',action:roomAction},
  {image:images[1],caption:'Garden seating',label:'Out in the garden',title:'Take a Moment',accent:'to Slow Down.',description:'Find a quiet seat on the lawn, beneath the parasols at Amberwood Inn.',action:{href:'/amenities',label:'Explore the Grounds'}},
  {image:images[3],caption:'A guest bedroom at Amberwood Inn',label:'Rooms & suites',title:'Settle In',accent:'and Unwind.',description:'Discover warm wooden interiors and thoughtfully furnished guest spaces.',action:roomAction},
 ];
 const intro=section('introduction');
 const featured=allRooms.filter(room=>room.featured);
 const chat=whatsapp(hotel.whatsapp,'Hello Amberwood Inn, I would like to enquire about a stay.');
 const blocks:Record<string,React.ReactNode>={
 hero:<HeroSlides slides={heroSlides}/>,
 search:
 <div className="reserve-shell wrap"><form action="/reservation" className="reserve-bar">
  <label><span><CalendarDays size={15}/> Check-in</span><input aria-label="Check-in" type="date" name="checkIn" style={{caretColor:"transparent"}}/></label><label><span><CalendarDays size={15}/> Check-out</span><input aria-label="Check-out" type="date" name="checkOut" style={{caretColor:"transparent"}}/></label>
  <label><span>Adults</span><select name="adults" defaultValue="2">{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
  <label><span>Children</span><select name="children">{[0,1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
  <label><span>Rooms</span><select name="rooms">{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label>
  <button className="button dark">Enquire Now <ArrowRight size={16}/></button>
 </form></div>,
 rooms:<section className="rooms-band accommodation-band"><div className="wrap section"><Reveal className="accommodation-heading"><p className="eyebrow"><span/> Rooms & Suites</p><h2>{section('rooms')?.title||<>Rest, Relax <em>&amp; Unwind.</em></>}</h2>{section('rooms')?.body&&<p>{section('rooms')?.body}</p>}</Reveal>{allRooms.length?<Reveal className="room-grid" variant="stagger">{(featured.length?featured:allRooms).slice(0,3).map(room=><RoomCard key={room.id} room={room} currency={hotel.currency}/>)}</Reveal>:<Reveal className="room-preview" variant="stagger">{images.slice(3,6).map(image=><HotelPhoto key={image.src} image={image}/>)}</Reveal>}<TextLink href="/rooms">Explore accommodation</TextLink></div></section>,
 introduction:<section id="welcome" className="wrap editorial welcome"><Reveal className="editorial-copy"><p className="eyebrow"><span/> The Amberwood welcome</p><h2>{intro?.title||<>A Place to Feel<br/><em>at Home.</em></>}</h2><p>{intro?.body||'From a quiet moment on the lawn to an evening beneath the chandelier, Amberwood Inn invites you to settle in, slow down and make yourself at home.'}</p><TextLink href="/about">Discover Amberwood Inn</TextLink></Reveal><Reveal className="layered" variant="image"><HotelPhoto image={intro?.media?photo(intro.media):images[2]}/><HotelPhoto image={images[1]} className="inset-photo"/></Reveal></section>,
 garden:<section className="wrap editorial section garden"><Reveal className="garden-photo" variant="image"><HotelPhoto image={section("garden")?.media?photo(section("garden")!.media!):images[1]}/></Reveal><Reveal className="editorial-copy"><p className="eyebrow"><span/> Around the inn</p><h2>{section('garden')?.title||<>Take a Moment<br/><em>to Slow Down.</em></>}</h2><p>{section('garden')?.body||'Take a seat outdoors and enjoy the garden at your own pace.'}</p><ul className="amenity-list">{(amenities.length?amenities:[{slug:'garden',title:'Landscaped garden'},{slug:'seating',title:'Outdoor seating'}]).map(item=><li key={item.slug}><Leaf size={17}/>{item.title}</li>)}</ul><TextLink href="/amenities">Explore the grounds</TextLink></Reveal></section>,
 experiences:hotel.sections.experiences!==false&&experiences.length>0&&<section className="wrap section"><p className="eyebrow"><span/> Experiences</p><h2>{section('experiences')?.title||'Explore the surroundings.'}</h2>{experiences.slice(0,3).map(item=><article key={item.slug}><h3>{item.title}</h3><p>{item.body}</p></article>)}<TextLink href="/experiences">View experiences</TextLink></section>,
 gallery:<section className="wrap section gallery-home"><Reveal><p className="eyebrow"><span/> The Gallery</p><h2>{section('gallery')?.title||<>A Glimpse <em>of Amberwood.</em></>}</h2></Reveal><Reveal className="gallery-grid" variant="stagger">{(gallery.length?gallery.flatMap(item=>item.media?[photo(item.media)]:[]):[images[0],images[3],images[6],images[7]]).slice(0,4).map(item=><Link href="/gallery" key={item.src}><HotelPhoto image={item}/><span className="gallery-icon"><MoveUpRight size={18}/></span></Link>)}</Reveal><TextLink href="/gallery">View the gallery</TextLink></section>,
 testimonials:testimonials.length>0&&<section className="wrap section"><p className="eyebrow"><span/> Guest experiences</p><h2>{section('testimonials')?.title||'From Our Guests.'}</h2>{testimonials.map(item=><figure key={item.slug}><blockquote>{item.body}</blockquote><figcaption>{item.title}</figcaption></figure>)}</section>,
 "reservation-cta":<section className="booking-cta"><Reveal><p className="eyebrow"><span/> Amberwood Inn</p><h2>{section('reservation-cta')?.title||<>Your Next Stay <em>Awaits.</em></>}</h2>{section('reservation-cta')?.body&&<p>{section('reservation-cta')?.body}</p>}<div className="actions"><Link href="/reservation" className="button gold">Book Your Stay <ArrowRight size={16}/></Link>{chat&&<a className="button outline" href={chat}>Chat on WhatsApp</a>}<Link href="/contact" className="button outline">Contact Us</Link></div></Reveal></section>
 ,faqs:faqs.length>0&&<section className="wrap section prose"><h2>{section("faqs")?.title||"Frequently asked questions"}</h2>{faqs.map(item=><details key={item.slug}><summary>{item.title}</summary><p>{item.body}</p></details>)}</section>
 };
 const visible=arrange(hotel.sections,sections.map(item=>item.slug)).filter(item=>item.visible);
 const paired=visible[0]?.key==='hero'&&visible[1]?.key==='search';
 return visible.map(({key},index)=>{
 if(paired&&index===0)return <div className="stay-intro" key="stay">{blocks.hero}{blocks.search}</div>;
 if(paired&&index===1)return null;
 const item=section(key);
 return <Fragment key={key}>{Object.hasOwn(blocks,key)?blocks[key]:item&&<section className="wrap section"><article className={item.media?"story has-photo":"story"}>{item.media&&<div className="story-image"><HotelPhoto image={photo(item.media)}/></div>}<div className="story-copy"><h2>{item.title}</h2><p className="prose">{item.body}</p></div></article></section>}</Fragment>
 });
}

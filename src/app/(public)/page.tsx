import {homeMetadata} from '@/features/content/seo';
import {resolveSlides,resolveGallery,homeDefaults,resolvePlacement,inset} from '@/features/content/placements';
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

export async function generateMetadata(){return homeMetadata()}

export default async function Home({searchParams}:{searchParams:Promise<{slide?:string}>}){
 const requested=Number((await searchParams).slide)-1;
 const [hotel,allRooms,sections,slides,amenities,gallery,testimonials,experiences,faqs]=await Promise.all([settings(),rooms(),entries('site_sections'),entries('hero_slides'),entries('amenities'),entries('gallery_items'),entries('testimonials'),entries('experiences'),entries('faqs')]);
 const section=(slug:string)=>sections.find(item=>item.slug===slug);
 const heroSlides=resolveSlides(hotel,slides).map(slide=>({...slide,description:slide.body}));
 const [intro,secondary,garden]=homeDefaults.map(base=>resolvePlacement(base,sections));
 const featured=allRooms.filter(room=>room.featured);
 const chat=whatsapp(hotel.whatsapp,'Hello Amberwood Inn, I would like to enquire about a stay.');
 const blocks:Record<string,React.ReactNode>={
 hero:<HeroSlides key={String(requested)} slides={heroSlides} initial={Number.isInteger(requested)&&requested>=0&&requested<heroSlides.length?requested:undefined}/>,
 search:
 <div className="reserve-shell wrap"><form action="/reservation" className="reserve-bar">
  <label><span><CalendarDays size={15}/> Check-in</span><input aria-label="Check-in" type="date" name="checkIn" style={{caretColor:"transparent"}}/></label><label><span><CalendarDays size={15}/> Check-out</span><input aria-label="Check-out" type="date" name="checkOut" style={{caretColor:"transparent"}}/></label>
  <label><span>Adults</span><select name="adults" defaultValue="2">{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
  <label><span>Children</span><select name="children">{[0,1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
  <label><span>Rooms</span><select name="rooms">{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label>
  <button className="button dark">Enquire Now <ArrowRight size={16}/></button>
 </form></div>,
 rooms:<section id="home-rooms" className="rooms-band accommodation-band"><div className="wrap section"><Reveal className="accommodation-heading"><p className="eyebrow"><span/> Rooms & Suites</p><h2>{section('rooms')?.title||<>Rest, Relax <em>&amp; Unwind.</em></>}</h2>{section('rooms')?.body&&<p>{section('rooms')?.body}</p>}</Reveal>{allRooms.length?<Reveal className="room-grid" variant="stagger">{(featured.length?featured:allRooms).slice(0,3).map(room=><RoomCard key={room.id} room={room} currency={hotel.currency}/>)}</Reveal>:<Reveal className="room-preview" variant="stagger">{images.slice(3,6).map(image=><HotelPhoto key={image.src} image={image}/>)}</Reveal>}<TextLink href="/rooms">Explore accommodation</TextLink></div></section>,
 introduction:<section id="welcome" className="wrap editorial welcome"><Reveal className="editorial-copy"><p className="eyebrow"><span/> The Amberwood welcome</p><h2>{section('introduction')?.title||<>A Place to Feel<br/><em>at Home.</em></>}</h2><p>{intro.body||homeDefaults[0].body}</p><TextLink href="/about">Discover Amberwood Inn</TextLink></Reveal><Reveal className="layered" variant="image"><HotelPhoto image={intro.image!}/><HotelPhoto image={secondary.image!} className="inset-photo"/></Reveal></section>,
 garden:<section id="home-garden" className="wrap editorial section garden"><Reveal className="garden-photo" variant="image"><HotelPhoto image={garden.image!}/></Reveal><Reveal className="editorial-copy"><p className="eyebrow"><span/> Around the inn</p><h2>{section('garden')?.title||<>Take a Moment<br/><em>to Slow Down.</em></>}</h2><p>{garden.body||homeDefaults[2].body}</p><ul className="amenity-list">{(amenities.length?amenities:[{slug:'garden',title:'Landscaped garden'},{slug:'seating',title:'Outdoor seating'}]).map(item=><li key={item.slug}><Leaf size={17}/>{item.title}</li>)}</ul><TextLink href="/amenities">Explore the grounds</TextLink></Reveal></section>,
 experiences:hotel.sections.experiences!==false&&experiences.length>0&&<section id="home-experiences" className="wrap section"><p className="eyebrow"><span/> Experiences</p><h2>{section('experiences')?.title||'Explore the surroundings.'}</h2>{experiences.slice(0,3).map(item=><article key={item.slug}><h3>{item.title}</h3><p>{item.body}</p></article>)}<TextLink href="/experiences">View experiences</TextLink></section>,
 gallery:<section id="home-gallery" className="wrap section gallery-home"><Reveal><p className="eyebrow"><span/> The Gallery</p><h2>{section('gallery')?.title||<>A Glimpse <em>of Amberwood.</em></>}</h2></Reveal><Reveal className="gallery-grid" variant="stagger">{resolveGallery(gallery).home.map(entry=>entry.image).map((item,index)=><Link href="/gallery" key={index+item.src}><HotelPhoto image={item}/><span className="gallery-icon"><MoveUpRight size={18}/></span></Link>)}</Reveal><TextLink href="/gallery">View the gallery</TextLink></section>,
 testimonials:testimonials.length>0&&<section id="home-testimonials" className="wrap section"><p className="eyebrow"><span/> Guest experiences</p><h2>{section('testimonials')?.title||'From Our Guests.'}</h2>{testimonials.map(item=><figure key={item.slug}><blockquote>{item.body}</blockquote><figcaption>{item.title}</figcaption></figure>)}</section>,
 "reservation-cta":<section id="home-reservation-cta" className="booking-cta"><Reveal><p className="eyebrow"><span/> Amberwood Inn</p><h2>{section('reservation-cta')?.title||<>Your Next Stay <em>Awaits.</em></>}</h2>{section('reservation-cta')?.body&&<p>{section('reservation-cta')?.body}</p>}<div className="actions"><Link href="/reservation" className="button gold">Book Your Stay <ArrowRight size={16}/></Link>{chat&&<a className="button outline" href={chat}>Chat on WhatsApp</a>}<Link href="/contact" className="button outline">Contact Us</Link></div></Reveal></section>
 ,faqs:faqs.length>0&&<section id="home-faqs" className="wrap section prose"><h2>{section("faqs")?.title||"Frequently asked questions"}</h2>{faqs.map(item=><details key={item.slug}><summary>{item.title}</summary><p>{item.body}</p></details>)}</section>
 };
 const visible=arrange(hotel.sections,sections.filter(item=>item.slug!==inset).map(item=>item.slug)).filter(item=>item.visible);
 const paired=visible[0]?.key==='hero'&&visible[1]?.key==='search';
 return <>{!visible.some(item=>item.key==='hero')&&<h1 className="sr-only">{hotel.name}</h1>}{visible.map(({key},index)=>{
 if(paired&&index===0)return <div className="stay-intro" key="stay">{blocks.hero}{blocks.search}</div>;
 if(paired&&index===1)return null;
 const item=section(key);
 return <Fragment key={key}>{Object.hasOwn(blocks,key)?blocks[key]:item&&<section id={"home-"+key} className="wrap section"><article className={item.media?"story has-photo":"story"}>{item.media&&<div className="story-image"><HotelPhoto image={photo(item.media)}/></div>}<div className="story-copy"><h2>{item.title}</h2><p className="prose">{item.body}</p></div></article></section>}</Fragment>
 })}</>;
}

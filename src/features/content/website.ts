import {cache} from 'react';
import {arrange,builtins,inset} from './layout';
import {homeDefaults,pageDefaults,resolvePlacement,resolveSlides,resolveGallery,type Placement} from './placements';
import {entries,photo,rooms,settings} from './public';

export type Location={label:string;href:string};
export type LiveItem=Placement&{section:string;locations:Location[];extra?:boolean};

export const website=cache(async()=>{
 const [hotel,slides,sections,pages,photos,roomList,amenities,dining,experiences,faqs,testimonials]=await Promise.all([
  settings(),entries('hero_slides'),entries('site_sections'),entries('pages'),entries('gallery_items'),rooms(),
  entries('amenities'),entries('dining_venues'),entries('experiences'),entries('faqs'),entries('testimonials')
 ]);
 const result:LiveItem[]=[];
 const add=(section:string,item:Placement,locations:Location[],extra=false)=>{
  if(locations.length)result.push({...item,section,locations,extra});
 };
 const order=arrange(hotel.sections,sections.map(row=>row.slug)).filter(row=>row.visible).map(row=>row.key);
 const home=(key:string,label:string):Location[]=>order.includes(key)?[{label:'Home / '+label,href:'/#'+(key==='introduction'?'welcome':'home-'+key)}]:[];
 const page=(slug:string,label:string)=>({label,href:'/'+slug});
 const active={dining:hotel.sections.dining!==false&&dining.length>0,experiences:hotel.sections.experiences!==false&&experiences.length>0};
 resolveSlides(hotel,slides).forEach((slide,i)=>add('hero',{...slide,title:[slide.title,slide.accent].filter(Boolean).join(' ')},home('hero','Slide '+(i+1)).map(place=>({...place,href:'/?slide='+(i+1)+'#home-hero'}))));
 const gallery=resolveGallery(photos);
 gallery.gallery.forEach((item,i)=>{
  const pos=gallery.home.findIndex(row=>row.slug===item.slug);
  add('gallery',item,[page('gallery#photo-'+(i+1),'Gallery / Photo '+(i+1)),...(pos<0?[]:home('gallery','Gallery '+(pos+1)))]);
 });
 for(const key of order){
  if(['hero','search'].includes(key)||key==='experiences'&&!active.experiences||key==='testimonials'&&!testimonials.length||key==='faqs'&&!faqs.length)continue;
  const base=homeDefaults.find(item=>item.slug===key);
  const item=resolvePlacement(base||{slug:key,title:'',body:''},sections);
  if(base&&!base.image)item.image=undefined;
  if(base&&['garden','introduction'].includes(key)&&!item.body)item.body=base.body;
  if(base&&!['rooms','introduction','garden','reservation-cta'].includes(key))item.body='';
  add('content',item,home(key,Object.hasOwn(builtins,key)?builtins[key]:item.title));
  if(key==='introduction')add('content',resolvePlacement(homeDefaults.find(item=>item.slug===inset)!,sections),home(key,'Welcome inset'));
 }
 const featured=roomList.filter(room=>room.featured);
 const cards=(featured.length?featured:roomList).slice(0,3);
 for(const room of roomList){
  const detail=page('rooms/'+room.slug,'Room / '+room.name);
  const gallery=room.room_images?.slice().sort((a,b)=>a.display_order-b.display_order).flatMap(item=>item.media?[photo(item.media)]:[])||[];
  const cover=room.cover?photo(room.cover):undefined;
  add('rooms',{slug:room.slug,title:room.name,body:room.description,image:cover},[page('rooms','Rooms'),...(cover||!gallery.length?[detail]:[]),...(cards.includes(room)?home('rooms','Rooms'):[])]);
  gallery.forEach((image,i)=>add('rooms',{slug:room.slug,title:room.name,body:'',image},[{...detail,label:detail.label+' / Photo '+(i+1)}],true));
 }
 for(const slug of new Set([...Object.keys(pageDefaults),...pages.map(item=>item.slug),...Object.keys(active)])){
  if(slug==='dining'&&!active.dining||slug==='experiences'&&!active.experiences)continue;
  const base=Object.hasOwn(pageDefaults,slug)?pageDefaults[slug]:{slug,title:slug==='dining'?'Dining':'Experiences',body:''};
  const item=resolvePlacement(base,pages);
  if(slug==='amenities'&&amenities.length&&!pages.some(row=>row.slug===slug))item.body='';
  if(!item.image&&(slug==='dining'||slug==='experiences')){
   const media=(slug==='dining'?dining:experiences).find(row=>row.media)?.media;
   if(media)item.image=photo(media);
  }
  add('pages',item,[page(slug,'/'+slug)]);
 }
 for(const [section,list] of Object.entries({amenities,dining,experiences,faqs,testimonials})){
  if(section==='dining'&&!active.dining||section==='experiences'&&!active.experiences)continue;
  list.forEach((row,i)=>{
   const locations=section==='testimonials'?home('testimonials','Guest experiences'):
   section==='faqs'?[page('contact','Contact / FAQs'),...home('faqs','FAQs')]:
   [page(section,'/'+section),...(section==='amenities'?home('garden','Amenity name'):section==='experiences'&&i<3?home('experiences','Experience text'):[])];
   const image=row.media&&!['faqs','testimonials'].includes(section)?photo(row.media):undefined;
   add(section,{slug:row.slug,title:row.title,body:row.body,image},locations);
  });
 }
 return result;
});

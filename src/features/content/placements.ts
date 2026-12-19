import {images,photo,type Entry,type Photo} from './public';

export type Placement={slug:string;title:string;body:string;image?:Photo;order?:number};
import {inset} from './layout';
export {inset};
export const homeDefaults:Placement[]=[
 {slug:'introduction',title:'A Place to Feel at Home.',body:'From a quiet moment on the lawn to an evening beneath the chandelier, Amberwood Inn invites you to settle in, slow down and make yourself at home.',image:images[2]},
 {slug:inset,title:'Welcome inset',body:'',image:images[1]},
 {slug:'garden',title:'Take a Moment to Slow Down.',body:'Take a seat outdoors and enjoy the garden at your own pace.',image:images[1]},
 {slug:'rooms',title:'Rest, Relax & Unwind.',body:''},
 {slug:'experiences',title:'Explore the surroundings.',body:''},
 {slug:'gallery',title:'A Glimpse of Amberwood.',body:''},
 {slug:'testimonials',title:'From Our Guests.',body:''},
 {slug:'reservation-cta',title:'Your Next Stay Awaits.',body:''},
 {slug:'faqs',title:'Frequently asked questions',body:''},
];
export const pageDefaults:Record<string,Placement>={
 contact:{slug:'contact',title:'Contact Amberwood Inn',body:'Ask us about your stay, arrival or room preferences.',image:images[6]},
 reservation:{slug:'reservation',title:'Book Your Stay',body:'Share your dates and guest details. Our team will confirm availability and help finalize your stay.',image:images[1]},
 about:{slug:'about',title:'About Amberwood Inn',body:'Amberwood Inn brings together warm wooden interiors, landscaped gardens and spaces to pause between plans.',image:images[2]},
 amenities:{slug:'amenities',title:'Amenities',body:'Take a seat beneath a parasol or spend a quiet moment on the garden lawn.',image:images[1]},
 rooms:{slug:'rooms',title:'Rooms & Suites',body:'Thoughtfully designed spaces for a restful stay.'},
 gallery:{slug:'gallery',title:'A Glimpse of Amberwood',body:'Explore the inn, its interiors and its garden through photographs.'},
};
export function resolvePlacement(base:Placement,rows:Entry[]):Placement{
 const row=rows.find(item=>item.slug===base.slug);
 return row?{...base,title:row.title,body:row.body,image:row.media?photo(row.media):base.image}:base;
}

type Slide=Placement&{image:Photo;caption:string;label:string;accent?:string;action:{href:string;label:string}};
export function resolveSlides(hotel:{name:string;tagline:string},rows:Entry[]):Slide[]{
 const original=hotel.tagline==='Where Every Stay Feels Like Home';
 const action={href:'/rooms',label:'Explore Our Rooms'};
 const base:Slide[]=[
 {slug:'website-slide-1',image:images[0],caption:'The lawn at Amberwood Inn',label:'Welcome to '+hotel.name,title:original?'Where Every Stay':hotel.tagline,accent:original?'Feels Like Home.':undefined,body:'Discover warm hospitality, thoughtfully designed spaces and peaceful moments at Amberwood Inn.',action},
 {slug:'website-slide-2',image:images[1],caption:'Garden seating',label:'Out in the garden',title:'Take a Moment',accent:'to Slow Down.',body:'Find a quiet seat on the lawn, beneath the parasols at Amberwood Inn.',action:{href:'/amenities',label:'Explore the Grounds'}},
 {slug:'website-slide-3',image:images[3],caption:'A guest bedroom at Amberwood Inn',label:'Rooms & suites',title:'Settle In',accent:'and Unwind.',body:'Discover warm wooden interiors and thoughtfully furnished guest spaces.',action}
 ];
 const custom=rows.flatMap(row=>row.media&&!base.some(item=>item.slug===row.slug)?[{slug:row.slug,image:photo(row.media),caption:row.media.alt,label:hotel.name,title:row.title,body:row.body,action}]:[]);
 if(custom.length&&!rows.some(row=>base.some(item=>item.slug===row.slug)))return custom;
 return [...base.map((item,order)=>{
  const row=rows.find(r=>r.slug===item.slug);
  if(!row)return {...item,order};
  const unchanged=row.title===[item.title,item.accent].filter(Boolean).join(' ');
  return {...item,order,image:row.media?photo(row.media):item.image,caption:row.media?.alt||item.caption,body:row.body,title:unchanged?item.title:row.title,accent:unchanged?item.accent:undefined};
 }),...custom];
}
export function resolveGallery(rows:Entry[]){
 const base=images.map((image,order)=>({slug:'website-photo-'+image.name,image,title:image.alt,body:'',order}));
 const custom=rows.flatMap(row=>row.media&&!base.some(item=>item.slug===row.slug)?[{slug:row.slug,image:photo(row.media),title:row.title,body:row.body}]:[]);
 if(custom.length&&!rows.some(row=>base.some(item=>item.slug===row.slug)))return {gallery:custom,home:custom.slice(0,4)};
 const gallery=base.map(item=>{
  const row=rows.find(r=>r.slug===item.slug);
  return row?{...item,title:row.title,body:row.body,image:row.media?photo(row.media):item.image}:item;
 });
 return {gallery:[...gallery,...custom],home:[gallery[0],gallery[3],gallery[6],gallery[7]]};
}

export const inset='welcome-inset-photo';
export const builtins:Record<string,string>={
 hero:'Hero slideshow',search:'Enquiry bar',rooms:'Rooms',introduction:'Welcome',garden:'Garden & amenities',experiences:'Experiences',gallery:'Gallery',testimonials:'Testimonials',faqs:'Frequently asked questions','reservation-cta':'Booking invitation'
};
export const reserved=['admin','auth','api'];
export const standard=['rooms','gallery','contact','reservation','about','amenities','dining','experiences','privacy-policy','terms-and-conditions','cancellation-policy'];
export const customPage=(slug:string)=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)&&![...reserved,...standard].includes(slug);
export type LayoutSettings={homeOrder?:string[];homeHidden?:string[];amenities?:boolean;rooms?:boolean;gallery?:boolean;testimonials?:boolean;experiences?:boolean;dining?:boolean};
export function arrange(config:LayoutSettings,slugs:string[]){
 const keys=new Set([...Object.keys(builtins),...slugs.filter(key=>key!==inset)]);
 const order=Array.isArray(config.homeOrder)?config.homeOrder:[];
 const legacy=Object.entries(config).filter(([,value])=>value===false).map(([key])=>key==='amenities'?'garden':key);
 const hidden=new Set(Array.isArray(config.homeHidden)?config.homeHidden:legacy);
 return [...new Set([...order,...keys])].filter(key=>keys.has(key)).map(key=>({key,visible:!hidden.has(key)}));
}

export const sample=(slug:string)=>slug.startsWith('sample-')||slug==='development-room';

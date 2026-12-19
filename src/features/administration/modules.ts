type Field={key:string;label:string;type?:'number'|'checkbox'|'textarea'|'date'|'email'|'time'|'json'|'select'|'media'|'room';optional?:boolean;choices?:string[];min?:number;max?:number};
type Module={table:string;title:string;fields:Field[];admin?:boolean;readonly?:boolean;singleton?:boolean};
const field=(key:string,label:string,type?:Field['type'],optional=false):Field=>({key,label,type,optional});
const entry=[field('slug','Slug'),field('title','Title'),field('body','Content','textarea',true),field('media_id','Image','media',true),field('display_order','Display order','number'),field('seo_title','SEO title',undefined,true),field('seo_description','SEO description',undefined,true),field('published','Published','checkbox')];
const content=(table:string,title:string):Module=>({table,title,fields:entry,admin:true});
export const roomFields=[field('slug','Slug'),field('name','Name'),field('description','Description','textarea'),field('bed_type','Bed configuration'),field('size_m2','Size (m²)','number',true),{...field('capacity','Guests per room','number'),min:1,max:30},{...field('inventory','Inventory','number'),min:0,max:1000},{...field('base_price','Base price in minor units','number'),min:0,max:100000000},field('cover_id','Cover image','media',true),field('featured','Featured on homepage','checkbox'),field('published','Published','checkbox'),field('archived','Archived','checkbox')];
export const modules:Record<string,Module>={
 rooms:{table:'room_types',title:'Rooms',fields:roomFields,admin:true},
 pricing:{table:'room_pricing',title:'Pricing',admin:true,fields:[field('room_id','Room','room'),{...field('kind','Rule type','select'),choices:['override','seasonal','weekend']},field('start_date','Start date','date'),field('end_date','End date (exclusive)','date'),{...field('price','Nightly price in minor units','number'),min:0,max:100000000}]},
 availability:{table:'availability_blocks',title:'Availability',fields:[field('room_id','Room','room'),field('start_date','Start date','date'),field('end_date','End date (exclusive)','date'),{...field('quantity','Rooms blocked','number'),min:1,max:1000},field('reason','Reason')]},
 amenities:content('amenities','Amenities'),
 gallery:content('gallery_items','Gallery'),
 content:content('site_sections','Homepage content'),
 pages:content('pages','Pages and policies'),
 hero:content('hero_slides','Hero slides'),
 experiences:content('experiences','Experiences'),
 dining:content('dining_venues','Dining'),
 testimonials:content('testimonials','Testimonials'),
 faqs:content('faqs','FAQs'),
 settings:{table:'hotel_settings',title:'Hotel settings',admin:true,singleton:true,fields:[field('name','Hotel name'),field('tagline','Tagline'),field('address','Address','textarea',true),field('email','Email','email',true),field('phone','Telephone',undefined,true),field('whatsapp','WhatsApp international number',undefined,true),field('maps_url','Google Maps directions URL',undefined,true),field('maps_embed','Google Maps embed URL',undefined,true),field('logo','Logo URL',undefined,true),field('favicon','Favicon URL',undefined,true),field('timezone','Timezone'),field('currency','Currency code'),{...field('tax_bps','Tax basis points','number'),min:0,max:10000},field('check_in_time','Check-in time','time',true),field('check_out_time','Check-out time','time',true),field('social_links','Social links (JSON)','json'),field('branding','Branding (JSON)','json')]},
 'private-settings':{table:'hotel_private_settings',title:'Notifications',admin:true,singleton:true,fields:[field('notification_email','Reservation notification email','email',true)]},
 enquiries:{table:'contact_enquiries',title:'Contact enquiries',fields:[field('resolved','Resolved','checkbox')]},
 users:{table:'profiles',title:'Team users',admin:true,readonly:true,fields:[]},
 'audit-logs':{table:'audit_logs',title:'Audit logs',admin:true,readonly:true,fields:[]},
};
export const navigation=[['','Overview'],['rooms','Rooms'],['pricing','Pricing'],['availability','Availability'],['reservations','Reservations'],['amenities','Amenities'],['gallery','Gallery'],['media','Media'],['preview','Website preview'],['layout','Homepage layout'],['content','Sections'],['hero','Hero slides'],['pages','Pages & policies'],['experiences','Experiences'],['dining','Dining'],['testimonials','Testimonials'],['faqs','FAQs'],['enquiries','Enquiries'],['settings','Settings'],['private-settings','Notifications'],['users','Users'],['audit-logs','Audit logs']];
export const statuses=['new','contacted','pending confirmation','confirmed','checked in','checked out','cancelled','rejected'];
export const transitions:Record<string,string[]>={new:['contacted','pending confirmation','confirmed','rejected','cancelled'],contacted:['pending confirmation','confirmed','rejected','cancelled'],'pending confirmation':['confirmed','rejected','cancelled'],confirmed:['checked in','cancelled'],'checked in':['checked out']};

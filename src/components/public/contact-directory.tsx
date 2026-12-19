import {AtSign,MapPin,MessageCircle,Phone} from 'lucide-react';

type Details={address:string;phone:string;email:string;maps_url:string};
export function ContactDirectory({hotel,chat,title='Contact the inn'}:{hotel:Details;chat?:string|null;title?:string}){
 const map=hotel.maps_url?.startsWith('https://')?hotel.maps_url:null;
 const details=[
  hotel.phone?{label:'Telephone',value:hotel.phone,href:'tel:'+hotel.phone,Icon:Phone}:null,
  hotel.email?{label:'Email',value:hotel.email,href:'mailto:'+hotel.email,Icon:AtSign}:null,
  hotel.address||map?{label:'Visit',value:hotel.address||'Get directions',href:map,Icon:MapPin}:null,
  chat?{label:'WhatsApp',value:'Chat with the team',href:chat,Icon:MessageCircle}:null,
 ].filter(detail=>detail!==null);
 if(!details.length)return null;
 return <aside className="contact-directory" aria-label={title}><p className="eyebrow"><span/>Direct assistance</p><h2>{title}</h2>
 <ul>{details.map(({label,value,href,Icon})=><li key={label}><Icon size={18}/><div><span>{label}</span>{href?<a href={href}>{value}</a>:<p>{value}</p>}</div></li>)}</ul></aside>;
}


import {sample} from '@/features/content/layout';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {money,photo,type Room} from '@/features/content/public';
import {HotelPhoto} from './photo';
export function TextLink({href,children}:{href:string;children:React.ReactNode}){
 return <Link className="text-link" href={href}>{children}<ArrowRight size={16}/></Link>;
}
export function RoomCard({room,currency}:{room:Room;currency:string}){
 return <article className="room-card" data-nosnippet={sample(room.slug)?"":undefined}>{room.cover&&<Link href={'/rooms/'+room.slug} aria-label={'View '+room.name}><HotelPhoto image={photo(room.cover)}/></Link>}<div className="room-copy"><p className="eyebrow">Up to {room.capacity} guests · {room.bed_type}</p><h3>{room.name}</h3><p>{room.description}</p><p>From {money(room.base_price,currency)} / night</p><div className="actions"><TextLink href={'/rooms/'+room.slug}>View Room</TextLink><Link href={'/reservation?room='+room.id}>Enquire Now</Link></div></div></article>;
}


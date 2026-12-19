import Image from 'next/image';
import {isHotelUpload} from '@/features/media/source';
import type {Photo} from '@/features/content/public';
export function HotelPhoto({image,priority=false,sizes='(max-width: 700px) 100vw, 45vw',className=''}:{image:Photo;priority?:boolean;sizes?:string;className?:string}) {
 return <div className={'photo '+className}><Image unoptimized={isHotelUpload(image.src)} src={image.src} alt={image.alt} fill sizes={sizes} preload={priority} style={{objectPosition:image.position}}/></div>;
}


import Link from 'next/link';
import {ArrowDown} from 'lucide-react';
import {HotelPhoto} from './photo';
import {Reveal} from '@/components/animations/reveal';
import type {Photo} from '@/features/content/public';

type Props={title:string;label:string;description?:string;image?:Photo;action?:{href:string;label:string};secondary?:{href:string;label:string}};
export function Masthead({title,label,description,image,action,secondary}:Props){
 return <section className={'masthead'+(image?' masthead-photo':'')}>
 {image&&<HotelPhoto image={image} priority sizes="100vw" className="masthead-image"/>}
 <div className="wrap masthead-inner"><Reveal immediate>
 <p className="eyebrow"><span/>{label}</p><h1>{title}</h1>
 {description&&<p className="hero-description">{description}</p>}
 {(action||secondary)&&<div className="actions hero-actions">{action&&<Link className="button gold" href={action.href}>{action.label}{action.href.startsWith('#')&&<ArrowDown size={15}/>}</Link>}{secondary&&<Link className="button outline" href={secondary.href}>{secondary.label}</Link>}</div>}
 </Reveal></div></section>;
}


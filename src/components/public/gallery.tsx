'use client';
import Image from 'next/image';
import {isHotelUpload} from '@/features/media/source';
import {ChevronLeft,ChevronRight,X,Maximize2} from 'lucide-react';
import {useRef,useState} from 'react';
import type {Photo} from '@/features/content/public';
import {HotelPhoto} from './photo';
import {Reveal} from '@/components/animations/reveal';

export function Gallery({images,filters=true}:{images:Photo[];filters?:boolean}) {
 const [category,setCategory]=useState('All');
 const [index,setIndex]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const start=useRef<number|null>(null);
 const categories=['All',...new Set(images.flatMap(item=>item.category?[item.category]:[]))];
 const visible=images.filter(item=>category==='All'||item.category===category);
 const current=visible[index];
 function move(delta:number){setIndex(i=>(i+delta+visible.length)%visible.length)}
 return <>{filters&&<div className="gallery-filters" aria-label="Filter photographs">{categories.map(name=><button type="button" aria-pressed={name===category} key={name} onClick={()=>{setCategory(name);setIndex(0)}}>{name}</button>)}</div>}
 <Reveal key={category} className="gallery-grid" variant="stagger">{visible.map((item,i)=><button type="button" id={'photo-'+(i+1)} key={item.src+i} aria-label={'View '+item.alt} onClick={()=>{setIndex(i);dialog.current?.showModal()}}><HotelPhoto image={item} sizes="(max-width: 720px) 47vw, 26vw"/><span className="gallery-icon"><Maximize2 size={20}/></span></button>)}</Reveal>
 <dialog ref={dialog} className="lightbox" aria-label="Hotel photographs" onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
 {current&&<div className="lightbox-inner" onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{if(start.current!==null&&Math.abs(e.changedTouches[0].clientX-start.current)>45)move(e.changedTouches[0].clientX<start.current?1:-1);start.current=null}}>
 <button type="button" className="close" autoFocus aria-label="Close image" onClick={()=>dialog.current?.close()}><X/></button>
 <button type="button" aria-label="Previous image" onClick={()=>move(-1)}><ChevronLeft/></button>
 <figure key={current.src} className="lightbox-photo"><Image unoptimized={isHotelUpload(current.src)} src={current.src} alt={current.alt} width={720} height={1280} sizes="75vw"/><figcaption>{current.alt}</figcaption></figure>
 <button type="button" aria-label="Next image" onClick={()=>move(1)}><ChevronRight/></button></div>}
 </dialog></>;
}


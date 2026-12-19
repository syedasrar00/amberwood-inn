'use client';
import Image from 'next/image';
import {isHotelUpload} from '@/features/media/source';
import Link from 'next/link';
import {ArrowDown,ArrowRight,ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';
import {Reveal} from '@/components/animations/reveal';
import {HotelPhoto} from './photo';
import type {Photo} from '@/features/content/public';

type Slide={image:Photo;caption:string;label:string;title:string;accent?:string;description:string;action:{href:string;label:string}};
const slideDuration=6500;

export function HeroSlides({slides,initial}:{slides:Slide[];initial?:number}){
 const [index,setIndex]=useState(initial??0);
 const [paused,setPaused]=useState(initial!==undefined);
 const [hovered,setHovered]=useState(false);
 const reduce=useReducedMotion();
 const start=useRef<number|null>(null);
 const slide=slides[index];
 const canRotate=slides.length>1&&!reduce;
 const rotating=canRotate&&!paused&&!hovered;
 useEffect(()=>{
  if(!rotating)return;
  let tick:number|undefined;
  const schedule=()=>{
   window.clearTimeout(tick);
   if(!document.hidden)tick=window.setTimeout(()=>setIndex((index+1)%slides.length),slideDuration);
  };
  schedule();
  document.addEventListener('visibilitychange',schedule);
  return ()=>{window.clearTimeout(tick);document.removeEventListener('visibilitychange',schedule);};
 },[rotating,index,slides.length]);
 function select(position:number){setPaused(true);setIndex(position);}
 function step(direction:number){select((index+direction+slides.length)%slides.length);}
 return <section id="home-hero" className="hero immersive-hero" aria-labelledby="hero-heading"
  onPointerEnter={event=>{if(event.pointerType==='mouse')setHovered(true);}}
  onPointerLeave={()=>setHovered(false)}
  onFocusCapture={event=>{if(!event.target.hasAttribute('data-hero-rotation'))setPaused(true);}}
  onKeyDown={event=>{if(slides.length<2||event.altKey||event.ctrlKey)return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();step(event.key==='ArrowLeft'?-1:1);}}}
  onTouchStart={event=>{start.current=event.touches[0].clientX;}}
  onTouchEnd={event=>{if(start.current===null)return;const distance=event.changedTouches[0].clientX-start.current;start.current=null;if(Math.abs(distance)>65)step(distance>0?-1:1);}}>
 <div className="hero-copy"><Reveal key={index} immediate>
 <p className="eyebrow hero-eyebrow"><span/>{slide.label}</p>
 <h1 id="hero-heading">{slide.title}{slide.accent&&<><br/><em>{slide.accent}</em></>}</h1>
 <p className="hero-description">{slide.description}</p>
 <div className="actions hero-actions"><Link href={slide.action.href} className="button gold">{slide.action.label} <ArrowRight size={16}/></Link><Link href="/reservation" className="button outline">Book Your Stay</Link></div>
 </Reveal><a href="#welcome" className="scroll-link"><span><ArrowDown size={15}/></span> Explore the inn</a></div>
 <div className="hero-visual">
 <AnimatePresence initial={false}>
 <motion.div key={slide.image.src} className="hero-frame" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduce?0:.8}}>
 <HotelPhoto image={slide.image} priority={index===0} sizes="(max-width: 700px) 100vw, 76vw" className="hero-photo"/>
 </motion.div>
 </AnimatePresence>
 <div className="hero-caption"><span/> {slide.caption}</div>
 {slides.length>1&&<div className="hero-dots" role="group" aria-label="Hero photographs">
 <button type="button" className="hero-step" data-hero-rotation aria-label={paused?'Play hero slideshow':'Pause hero slideshow'} onClick={()=>setPaused(current=>!current)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>
 <button type="button" className="hero-step" aria-label="Previous hero slide" onClick={()=>step(-1)}><ChevronLeft size={19}/></button>
 {slides.map((item,position)=><button type="button" key={position} aria-label={'Show photo '+(position+1)+': '+item.caption} aria-pressed={position===index} onClick={()=>select(position)}><Image unoptimized={isHotelUpload(item.image.src)} src={item.image.src} alt="" width={80} height={48} style={{objectPosition:item.image.position}}/></button>)}
 <button type="button" className="hero-step" aria-label="Next hero slide" onClick={()=>step(1)}><ChevronRight size={19}/></button>
 </div>}
 <span className="sr-only" aria-live={paused?'polite':'off'}>Slide {index+1} of {slides.length}: {slide.title} {slide.accent}</span>
 </div></section>;
}


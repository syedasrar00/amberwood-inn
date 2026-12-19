'use client';
import Link from 'next/link';
import Image from 'next/image';
import {isHotelUpload} from '@/features/media/source';
import {Menu,X,ChevronDown} from 'lucide-react';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';

export function Header({name,logo,optional,rooms}:{name:string;logo?:string;rooms:{href:string;label:string}[];optional:{href:string;label:string}[]}) {
 const path=usePathname();
 const [open,setOpen]=useState(false);
 const [roomsOpen,setRoomsOpen]=useState(false);
 const [scrolled,setScrolled]=useState(false);
 useEffect(()=>{
  const handle=()=>setScrolled(window.scrollY>20);
  handle();
  window.addEventListener('scroll',handle,{passive:true});
  return ()=>window.removeEventListener('scroll',handle);
 },[]);
 const links=[{href:'/',label:'Home'},{href:'/about',label:'About'},{href:'/rooms',label:'Rooms & Suites'},{href:'/amenities',label:'Amenities'},{href:'/gallery',label:'Gallery'},...optional,{href:'/contact',label:'Contact'}];
 return <header className={'site-header'+(scrolled?' is-scrolled':'')} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);setRoomsOpen(false)}}}>
   <Link className="wordmark" href="/" onClick={()=>setOpen(false)}>{logo?<Image unoptimized={isHotelUpload(logo)} src={logo} alt={name} width={150} height={48} className='hotel-logo'/>:<><span>{name==='Amberwood Inn'?'Amberwood':name}</span>{name==='Amberwood Inn'&&<small>— INN —</small>}</>}</Link>
   <nav aria-label="Main navigation" id="site-nav" className={open?'open':''}>{links.map(link=><div className="nav-item" key={link.href}><Link className={path===link.href?'current':''} aria-current={path===link.href?'page':undefined} onClick={()=>{setOpen(false);setRoomsOpen(false)}} href={link.href}>{link.label}</Link>{link.href==='/rooms'&&rooms.length>0&&<><button type="button" aria-label="Show room categories" aria-expanded={roomsOpen} aria-controls="room-navigation" onClick={()=>setRoomsOpen(!roomsOpen)}><ChevronDown size={14}/></button><div id="room-navigation" className={'rooms-menu'+(roomsOpen?' shown':'')} hidden={!roomsOpen}>{rooms.map(room=><Link key={room.href} href={room.href} onClick={()=>{setOpen(false);setRoomsOpen(false)}}>{room.label}</Link>)}</div></>}</div>)}</nav>
   <Link href="/reservation" className="button header-book" onClick={()=>setOpen(false)}>Book Your Stay</Link>
   <button type="button" className="menu-toggle" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="site-nav" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 </header>;
}



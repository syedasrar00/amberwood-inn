'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useState} from 'react';
import {LayoutDashboard,CalendarDays,BedDouble,Images,PanelsTopLeft,Settings,Menu,X,ArrowUpRight} from 'lucide-react';
import {navigation} from '@/features/administration/modules';

const groups=[
 {title:'Operations',icon:CalendarDays,keys:['','reservations','availability','enquiries']},
 {title:'Accommodation',icon:BedDouble,keys:['rooms','pricing','amenities']},
 {title:'Website',icon:PanelsTopLeft,keys:['preview','layout','content','hero','pages','gallery','experiences','dining','testimonials','faqs']},
 {title:'Library',icon:Images,keys:['media']},
 {title:'Management',icon:Settings,keys:['settings','private-settings','users','audit-logs']}
];
export function AdminNav({admin,children}:{admin:boolean;children:React.ReactNode}){
 const path=usePathname();
 const [open,setOpen]=useState(false);
 return <aside className="admin-sidebar">
 <div className="admin-brand"><Link href="/admin" className="wordmark">Amberwood Inn</Link><button aria-expanded={open} aria-label="Toggle navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
 <div className={open?'admin-links expanded':'admin-links'}>
 <nav aria-label="Administration">{groups.slice(0,admin?groups.length:1).map(({title,keys,icon:Icon})=><div key={title}>
 <strong><Icon size={15}/>{title}</strong>
 {keys.map(key=>{
 const href=key?'/admin/'+key:'/admin';
 return <Link key={key} href={href} onClick={()=>setOpen(false)} aria-current={path===href||key&&path.startsWith(href+'/')?'page':undefined}>{key===''&&<LayoutDashboard size={15}/>}{navigation.find(([route])=>route===key)?.[1]}</Link>
 })}
 </div>)}</nav>
 <Link href="/" target="_blank">View public site <ArrowUpRight size={16}/></Link>{children}</div></aside>
}

'use client';
import {HotelPhoto} from '@/components/public/photo';
import type {Photo} from '@/features/content/public';
import {useState} from 'react';
import Link from 'next/link';
import {ArrowUp,ArrowDown} from 'lucide-react';
import {saveLayout} from '@/features/administration/actions';
import type {LayoutSettings} from '@/features/content/layout';
type Item={image?:Photo;title?:string;key:string;visible:boolean;label:string;id?:string;draft?:boolean};
const sources:Record<string,string>={hero:'hero',rooms:'rooms',garden:'amenities',gallery:'gallery',testimonials:'testimonials',experiences:'experiences',faqs:'faqs'};
export function Arrange({initial,version,settings}:{initial:Item[];version:string;settings:LayoutSettings}){
 const [items,setItems]=useState(initial);
 function move(index:number,step:number){
 const next=items.slice();
 next.splice(index+step,0,...next.splice(index,1));
 setItems(next);
 }
 return <form action={saveLayout.bind(null,version)} className="layout-list">
 {items.map(({key,label,id,visible,draft,image,title},i)=><div key={key} className="layout-item">
 <input type="hidden" name="order" value={key}/>
 <label>{image&&<HotelPhoto image={image} sizes="80px"/>}<input type="checkbox" name="visible" value={key} checked={visible} onChange={()=>setItems(items.map(item=>item.key===key?{...item,visible:!visible}:item))}/><span>{label}{title&&title!==label&&<small>{title}</small>}</span>{draft?' · Draft':''}</label>
 <div>{Object.hasOwn(sources,key)&&<Link href={'/admin/'+sources[key]}>Items</Link>}
 {!['hero','search'].includes(key)&&<Link href={'/admin/content?'+(id?'edit='+id:'slot='+key)+'#editor'}>Edit</Link>}
 <button type="button" aria-label={'Move '+label+' up'} disabled={!i} onClick={()=>move(i,-1)}><ArrowUp size={17}/></button>
 <button type="button" aria-label={'Move '+label+' down'} disabled={i===items.length-1} onClick={()=>move(i,1)}><ArrowDown size={17}/></button></div></div>)}
 <h2>Optional pages</h2>
 {(['experiences','dining'] as const).map(key=><label key={key}><input type="checkbox" name={key} defaultChecked={settings[key]!==false}/> Enable {key} page when entries are published</label>)}
 <div className="actions"><button className="button dark">Save layout</button><button type="reset" onClick={()=>setItems(initial)}>Discard changes</button></div></form>
}

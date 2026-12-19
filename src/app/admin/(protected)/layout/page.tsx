import {requireTeam} from '@/lib/auth';
import {Arrange} from '@/components/admin/arrange';
import {arrange,builtins} from '@/features/content/layout';
import Link from 'next/link';
export default async function LayoutEditor({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}){
 const {db}=await requireTeam(true);
 const [hotel,sections,query]=await Promise.all([db.from('hotel_settings').select('sections,updated_at').single(),db.from('site_sections').select('slug,title,published,id').order('display_order').order('slug'),searchParams]);
 if(hotel.error||sections.error)return <p role="alert">Unable to load the homepage.</p>;
 const items=arrange(hotel.data.sections,sections.data.map(row=>row.slug)).map(item=>{
 const row=sections.data.find(row=>row.slug===item.key);
 return {...item,label:Object.hasOwn(builtins,item.key)?builtins[item.key]:row?.title,id:row?.id,draft:row&&!row.published};
 });
 return <><h1>Homepage layout</h1>
 <div className="quick-links"><Link href="/admin/content#editor">+ Add section</Link><Link href="/" target="_blank">View website ↗</Link></div>
 <p>Move sections or hide them without losing content. Changes go live when you save. Built-in sections use their original content until you publish a replacement. FAQs, experiences and testimonials need published entries.</p>
 {query.saved&&<p className="notice" role="status">Layout saved.</p>}{query.error&&<p role="alert">Could not save. Reload to check for another editor’s changes.</p>}
 <Arrange key={hotel.data.updated_at} initial={items} version={hotel.data.updated_at} settings={hotel.data.sections}/></>
}

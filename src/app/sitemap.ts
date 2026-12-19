import {customPage} from '@/features/content/layout';
import type {MetadataRoute} from 'next';
import {rooms,entries,settings} from '@/features/content/public';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const [published,pages,dining,experiences,hotel]=await Promise.all([rooms(),entries('pages'),entries('dining_venues'),entries('experiences'),settings()]);
 return [...new Set(['','about','rooms','amenities','gallery','contact','reservation','privacy-policy',...published.map(room=>'rooms/'+room.slug),...pages.filter(page=>customPage(page.slug)||['terms-and-conditions','cancellation-policy'].includes(page.slug)).map(page=>page.slug),...(dining.length&&hotel.sections.dining!==false?['dining']:[]),...(experiences.length&&hotel.sections.experiences!==false?['experiences']:[])])].map(path=>({url:new URL('/'+path,process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000').toString()}));
}

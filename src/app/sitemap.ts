import type {MetadataRoute} from 'next';
import {customPage} from '@/features/content/layout';
import {entries,rooms,settings} from '@/features/content/public';
import {resolveGallery,resolveSlides} from '@/features/content/placements';
import {absolute,imageUrl,preview,roomPhotos,sample} from '@/features/content/seo';

export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(preview)return [];
 const [published,pages,dining,experiences,hotel,slides,photos]=await Promise.all([
  rooms(),entries('pages'),entries('dining_venues'),entries('experiences'),settings(),entries('hero_slides'),entries('gallery_items')
 ]);
 const paths=new Set(['','about','rooms','amenities','gallery','contact','reservation','privacy-policy']);
 for(const {slug} of pages){
  if(!sample(slug)&&(customPage(slug)||['terms-and-conditions','cancellation-policy'].includes(slug)))paths.add(slug);
 }
 if(dining.length&&hotel.sections.dining!==false)paths.add('dining');
 if(experiences.length&&hotel.sections.experiences!==false)paths.add('experiences');
 const items:MetadataRoute.Sitemap=[];
 function add(path:string,photos:(string|undefined)[]){
  const images=[...new Set(photos.filter((url):url is string=>Boolean(url)))];
  items.push({url:absolute('/'+path),...(images.length?{images}:{})});
 }
 for(const path of paths){
  const media=[imageUrl(pages.find(item=>item.slug===path)?.media)];
  if(!path&&!hotel.sections.homeHidden?.includes('hero'))media.push(...resolveSlides(hotel,slides).map(item=>imageUrl(item.image)));
  if(path==='gallery')media.push(...resolveGallery(photos).gallery.map(item=>imageUrl(item.image)));
  add(path,media);
 }
 for(const room of published)if(!sample(room.slug))add('rooms/'+room.slug,roomPhotos(room));
 return items;
}

import {Masthead} from '@/components/public/masthead';
import type {Metadata} from 'next';
import {PageHead} from '@/components/public/page-head';
import {Gallery} from '@/components/public/gallery';
import {entries,images,photo} from '@/features/content/public';
async function headerContent(){return (await entries('pages')).find(item=>item.slug==='gallery')}
export async function generateMetadata():Promise<Metadata>{const content=await headerContent();return {title:content?.seo_title||content?.title||'Gallery',description:content?.seo_description||undefined,alternates:{canonical:'/gallery'}}}
export default async function GalleryPage(){
 const content=await headerContent();
 const managed=await entries('gallery_items');
 const photos=managed.length?managed.flatMap(item=>item.media?[photo(item.media)]:[]):images;
 return <>{content?.media?<Masthead label='Amberwood Inn' title={content.title} description={content.body} image={photo(content.media)}/>: <PageHead title={content?.title||'A Glimpse of Amberwood'} description={content?.body??'Explore the inn, its interiors and its garden through photographs.'}/>}<section className="wrap section"><Gallery images={photos}/></section></>;
}


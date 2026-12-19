import {pageMetadata} from '@/features/content/seo';
import {pageDefaults,resolveGallery} from '@/features/content/placements';
import {Masthead} from '@/components/public/masthead';
import type {Metadata} from 'next';
import {PageHead} from '@/components/public/page-head';
import {Gallery} from '@/components/public/gallery';
import {entries,photo} from '@/features/content/public';
async function headerContent(){return (await entries('pages')).find(item=>item.slug==='gallery')}
export async function generateMetadata():Promise<Metadata>{return pageMetadata('gallery','Photo Gallery',await headerContent())}
export default async function GalleryPage(){
 const content=await headerContent();
 const base=pageDefaults.gallery;
 const managed=await entries('gallery_items');
 const photos=resolveGallery(managed).gallery.map(item=>item.image);
 return <>{content?.media?<Masthead label='Amberwood Inn' title={content.title} description={content.body} image={photo(content.media)}/>: <PageHead title={content?.title||base.title} description={content?.body??base.body}/>}<section className="wrap section"><Gallery images={photos}/></section></>;
}


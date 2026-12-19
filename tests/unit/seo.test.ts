import {expect,it,vi} from 'vitest';
vi.mock('@/lib/supabase/server',()=>({publicClient:()=>null}));
import {absolute,imageUrl,jsonLd,pageMetadata,searchMetadata,snippet} from '../../src/features/content/seo';
import sitemap from '../../src/app/sitemap';
import robots from '../../src/app/robots';

it('keeps the canonical URL and share cards consistent',async()=>{
 const meta=await pageMetadata('contact','Contact',{slug:'contact',title:'Contact',body:'',media:null,seo_title:'Contact Amberwood Inn',seo_description:'Ask about arrival.'});
 expect(meta.title).toEqual({absolute:'Contact Amberwood Inn'});
 expect(meta.description).toBe('Ask about arrival.');
 expect(meta.openGraph?.url).toBe(absolute('/contact'));
 expect(meta.alternates?.canonical).toBe(meta.openGraph?.url);
 expect(meta.twitter?.images).toEqual(meta.openGraph?.images);
});
it('does not expose sample imagery or index sample pages',async()=>{
 expect(imageUrl({alt:'Sample only - Guest room',src:'/images/sample.webp'})).toBeUndefined();
 expect((await pageMetadata('sample-guide','Guide')).robots).toMatchObject({index:false});
 expect(searchMetadata({path:'/rooms/sample-guest-room',heading:'Example',name:'Inn',hidden:true,description:'Sample'}).robots).toMatchObject({index:false});
});
it('escapes structured data and limits automatically generated snippets',()=>{
 const value={name:'</script><script>'};
 expect(jsonLd(value)).not.toContain('<');
 expect(JSON.parse(jsonLd(value))).toEqual(value);
 expect(snippet('word '.repeat(100)).length).toBeLessThanOrEqual(160);
});
it('advertises public pages and images with the same origin as robots',async()=>{
 const routes=await sitemap();
 expect(robots().sitemap).toBe(absolute('/sitemap.xml'));
 expect(routes.find(row=>row.url===absolute('/gallery'))?.images).toHaveLength(8);
 expect(routes.map(item=>item.url)).not.toContain(absolute('/dining'));
 expect(routes.map(item=>item.url)).not.toContain(absolute('/admin'));
});

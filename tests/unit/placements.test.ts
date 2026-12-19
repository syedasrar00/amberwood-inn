import {expect,it,vi} from 'vitest';
vi.mock('@/lib/supabase/server',()=>({publicClient:()=>null}));
import {resolveGallery,resolveSlides,homeDefaults,resolvePlacement,inset} from '../../src/features/content/placements';
import {arrange} from '../../src/features/content/layout';
import {images} from '../../src/features/content/public';

const hotel={name:'Test',tagline:'Where Every Stay Feels Like Home'};
const replacement=(slug:string)=>({slug,title:'Changed',body:'Edited',media:{src:'/new.webp',alt:'New',focal_x:20,focal_y:60},seo_title:null,seo_description:null});
it('replaces one hero slide without changing the other images or the target link',()=>{
 const slides=resolveSlides(hotel,[]);
 const changed=resolveSlides(hotel,[replacement(slides[1].slug)]);
 expect(changed.map(item=>item.image.src)).toEqual([images[0].src,'/new.webp',images[3].src]);
 expect(changed[1].action).toEqual(slides[1].action);
 expect(changed[1].image.position).toBe('20% 60%');
 expect(resolveSlides(hotel,[replacement('custom')])).toHaveLength(1);
});
it('preserves the gallery and updates only corresponding homepage tiles',()=>{
 const base=resolveGallery([]);
 const changed=resolveGallery([replacement(base.gallery[3].slug)]);
 expect(changed.gallery).toHaveLength(images.length);
 expect(changed.home[1].image.src).toBe('/new.webp');
 expect(changed.home[0]).toEqual(base.home[0]);
 expect(resolveGallery([replacement(base.gallery[1].slug)]).home).toEqual(base.home);
});
it('keeps the welcome inset separate from other uses of the garden photo',()=>{
 const rows=[replacement(inset)];
 expect(arrange({},[inset]).some(item=>item.key===inset)).toBe(false);
 expect(resolvePlacement(homeDefaults.find(item=>item.slug===inset)!,rows).image?.src).toBe('/new.webp');
 expect(resolvePlacement(homeDefaults.find(item=>item.slug==='garden')!,rows).image).toEqual(images[1]);
});

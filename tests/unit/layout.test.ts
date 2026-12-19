import {expect,it} from 'vitest';
import {arrange,customPage} from '../../src/features/content/layout';
it('honours ordering, filters obsolete keys and keeps new sections',()=>{
 const result=arrange({homeOrder:['offer','rooms','old','offer'],homeHidden:['rooms']},['offer','new']);
 expect(result.slice(0,2)).toEqual([{key:'offer',visible:true},{key:'rooms',visible:false}]);
 expect(result.at(-1)?.key).toBe('new');
 expect(result.some(item=>item.key==='old')).toBe(false);
});
it('preserves legacy visibility and protects built-in routes',()=>{
 expect(arrange({amenities:false},[]).find(item=>item.key==='garden')?.visible).toBe(false);
 expect(['rooms','admin','about','../','api','contact'].some(customPage)).toBe(false);
 expect(customPage('winter-guide')).toBe(true);
});

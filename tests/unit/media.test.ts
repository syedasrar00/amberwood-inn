import {expect,it} from 'vitest';
import {MAX_UPLOAD_BYTES,validUpload} from '../../src/features/media/validation';
it('rejects unsupported, empty, excessive and oversized uploads',()=>{
 expect(validUpload([new File(['photo'],'photo.jpg',{type:'image/jpeg'})])).toBe(true);
 expect(validUpload([new File(['script'],'image.svg',{type:'image/svg+xml'})])).toBe(false);
 expect(validUpload([new File([],'empty.png',{type:'image/png'})])).toBe(false);
 expect(validUpload([new File([new Uint8Array(MAX_UPLOAD_BYTES+1)],'big.jpg',{type:'image/jpeg'})])).toBe(false);
 expect(validUpload(Array.from({length:7},()=>new File(['a'],'a.webp',{type:'image/webp'})))).toBe(false);
});


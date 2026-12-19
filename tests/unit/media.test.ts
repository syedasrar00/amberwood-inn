import {expect,it} from 'vitest';
import {MAX_UPLOAD_BYTES,validUpload} from '../../src/features/media/validation';
it('rejects unsupported, empty, excessive and oversized uploads',()=>{
 expect(validUpload([new File(['photo'],'photo.jpg',{type:'image/jpeg'})])).toBe(true);
 expect(validUpload([new File(['script'],'image.svg',{type:'image/svg+xml'})])).toBe(false);
 expect(validUpload([new File([],'empty.png',{type:'image/png'})])).toBe(false);
 expect(validUpload([new File([new Uint8Array(MAX_UPLOAD_BYTES+1)],'big.jpg',{type:'image/jpeg'})])).toBe(false);
 expect(validUpload(Array.from({length:7},()=>new File(['a'],'a.webp',{type:'image/webp'})))).toBe(false);
});


import {vi} from 'vitest';
import {isHotelUpload} from '../../src/features/media/source';
it('directly serves only images in the configured public hotel bucket',()=>{
 vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL','https://hotel.example.com');
 try{
  const path='/storage/v1/object/public/hotel-media/rooms/a.webp';
  expect(isHotelUpload('https://hotel.example.com'+path)).toBe(true);
  expect(isHotelUpload('https://hotel.example.com.other.org'+path)).toBe(false);
  expect(isHotelUpload('https://hotel.example.com'+path.replace('hotel-media','other'))).toBe(false);
  expect(isHotelUpload('/images/hotel/room.webp')).toBe(false);
 }finally{vi.unstubAllEnvs()}
});

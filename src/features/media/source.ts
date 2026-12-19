// Storage serves the WebP generated on upload. Keep local images on Next's optimizer.
export function isHotelUpload(src:string){
 const base=process.env.NEXT_PUBLIC_SUPABASE_URL;
 if(!base)return false;
 try{
 const url=new URL(src);
 return url.origin===new URL(base).origin && url.pathname.startsWith('/storage/v1/object/public/hotel-media/');
 }catch{return false}
}

export const MAX_UPLOAD_BYTES=3_800_000;
const types=new Set(['image/jpeg','image/png','image/webp']);
export function validUpload(files:FormDataEntryValue[]):files is File[]{
 return files.length>0&&files.length<=6&&files.every(file=>file instanceof File&&types.has(file.type)&&file.size>0)&&files.reduce((total,file)=>total+(file as File).size,0)<=MAX_UPLOAD_BYTES;
}


'use client';
import {FilePreview} from './file-preview';
import Image from 'next/image';
import {useRef,useState,useTransition} from 'react';
import {uploadOne} from '@/features/administration/actions';
import {MAX_UPLOAD_BYTES} from '@/features/media/validation';
export type Asset={id:string;label:string;src:string};
export function ImagePicker({name,label,assets,value,original,room=false}:{name:string;label:string;assets:Asset[];value:string;original?:{src:string;alt:string;position:string};room?:boolean}){
 const [files,setFiles]=useState<File[]>([]);
 const [id,select]=useState(value);
 const [added,setAdded]=useState<Asset[]>([]);
 const [pending,start]=useTransition();
 const [error,setError]=useState('');
 const file=useRef<HTMLInputElement>(null);
 const alt=useRef<HTMLInputElement>(null);
 const list=[...added,...assets];
 const current=list.find(item=>item.id===id);
 function upload(){
 const image=file.current?.files?.[0];
 const description=alt.current?.value.trim()||'';
 if(!image||image.size>MAX_UPLOAD_BYTES||description.length<3)return setError('Choose a photo up to 3.8 MB and add a description of at least 3 characters.');
 const data=new FormData();
 data.set('images',image);data.set('alt',description);data.set('category',room?'rooms':'hotel');
 setError('');
 start(async()=>{
 try{
 const result=await uploadOne(data);
 if(!result)throw new Error();
 setAdded([...added,result]);select(result.id);
 setFiles([]);
 if(file.current)file.current.value='';
 if(alt.current)alt.current.value='';
 }catch{setError('Upload failed. Check the image format and try again.')}
 });
 }
 return <div className="picker wide">
 <div className="photo-compare">
 {original&&<figure><Image width={620} height={350} src={original.src} alt={original.alt} unoptimized style={{objectPosition:original.position}}/><figcaption>Currently on the website</figcaption></figure>}
 {current&&current.src!==original?.src&&<figure><Image width={620} height={350} src={current.src} alt={current.label} unoptimized/><figcaption>{current.label} &middot; {id===value?'Saved selection':'New selection'}</figcaption></figure>}
 </div>
 <label>{label}<select name={name} value={id} onChange={event=>select(event.target.value)}><option value="">No image</option>{list.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
 <details><summary>Upload a new photo</summary>
 <p>Approved photos only. Uploading adds the image to the public library immediately. Save the record to use it here.</p>
 <label>JPEG, PNG or WebP · 3.8 MB max<input type="file" ref={file} onChange={e=>{setError('');setFiles(Array.from(e.target.files??[]))}} accept="image/jpeg,image/png,image/webp"/></label>
 <FilePreview files={files}/>
 <label>Describe the photo for screen readers<input ref={alt} maxLength={220}/></label>
 <button className="button outline" type="button" disabled={pending} onClick={upload}>{pending?'Uploading…':'Upload and select'}</button>
 {error&&<p role="alert">{error}</p>}</details></div>
}

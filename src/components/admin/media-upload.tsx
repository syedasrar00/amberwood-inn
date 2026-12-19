'use client';
import {FilePreview} from './file-preview';
import {useRef,useState} from 'react';
import {useFormStatus} from 'react-dom';
import {validUpload} from '@/features/media/validation';
import {Upload} from 'lucide-react';
import {Button} from '@/components/ui/button';

function Submit(){
 const {pending}=useFormStatus();
 return <div><Button type="submit" disabled={pending}>{pending?'Uploading…':'Upload images'}</Button>{pending&&<progress aria-label="Upload in progress"/>}</div>;
}
export function MediaUpload({action,categories}:{action:(form:FormData)=>Promise<void>;categories:string[]}){
 const input=useRef<HTMLInputElement>(null);
 const [files,setFiles]=useState<File[]>([]);
 const [active,setActive]=useState(false);
 return <form className="form-grid" action={action} onReset={()=>setFiles([])}>
 <label className={'wide upload-drop'+(active?' active':'')} onDragOver={event=>{event.preventDefault();setActive(true)}} onDragLeave={()=>setActive(false)} onDrop={event=>{
  event.preventDefault();setActive(false);
  if(input.current){input.current.files=event.dataTransfer.files;setFiles(Array.from(event.dataTransfer.files));}
 }}>
 <Upload size={20}/> Drop up to six images here or browse (3.8 MB total)
 <input ref={input} name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple required onChange={event=>setFiles(Array.from(event.target.files??[]))}/>
 <FilePreview files={files}/></label>
 <label>Initial alt text<input name="alt" required minLength={3} maxLength={220}/></label><label>Category<select name="category">{categories.map(category=><option key={category}>{category}</option>)}</select></label>
 {files.length>0&&!validUpload(files)?null:<Submit/>}</form>;
}



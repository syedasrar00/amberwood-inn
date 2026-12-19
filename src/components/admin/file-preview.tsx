'use client';
import Image from 'next/image';
import {useEffect,useState} from 'react';
import {validUpload} from '@/features/media/validation';

export function FilePreview({files}:{files:File[]}){
 if(!files.length)return null;
 if(!validUpload(files))return <span role="alert">Select up to six JPEG, PNG or WebP files under 3.8 MB in total.</span>;
 return <span className="upload-previews">{files.map((file,index)=><LocalPhoto key={index} file={file}/>)}</span>
}
function LocalPhoto({file}:{file:File}){
 const [src,setSrc]=useState('');
 useEffect(()=>{
  const reader=new FileReader();
  reader.onload=()=>setSrc(String(reader.result));
  reader.readAsDataURL(file);
  return ()=>reader.abort();
 },[file]);
 return <span>{src&&<Image src={src} alt={file.name} unoptimized width={320} height={180}/>}Selected · {file.name}</span>;
}

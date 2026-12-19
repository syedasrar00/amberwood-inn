import type {LiveItem} from '@/features/content/website';
import {images} from '@/features/content/public';
import {homeDefaults} from '@/features/content/placements';
import {ImagePicker,type Asset} from './image-picker';
import {modules} from '@/features/administration/modules';
import {saveModule} from '@/features/administration/actions';
type Option={id:string;label:string};
export function Fields({section,row,current,media=[],rooms=[]}:{section:string;current?:LiveItem;row?:Record<string,unknown>;media?:Asset[];rooms?:Option[]}){
 const definition=modules[section];
 const slot=section==='content'?homeDefaults.find(item=>item.slug===row?.slug):undefined;
 const textOnly=['testimonials','faqs'].includes(section)||Boolean(slot&&!slot.image);
 const assets=[...media,...images.filter(image=>!media.some(asset=>asset.src===image.src)).map(image=>({id:image.src,src:image.src,label:image.alt}))];
 return <form action={saveModule.bind(null,section,row?.id?String(row.id):null)} className="form-grid">
 {definition.fields.map(field=>{
  const existing=row?.[field.key];
  const value=existing==null?(field.key==='display_order'?'0':''):String(existing);
  if(field.type==='media'){
   if(textOnly)return <input type="hidden" key={field.key} name={field.key} value={value}/>;
   const original=current?.image;
   const selected=value||assets.find(asset=>asset.src===original?.src)?.id||'';
   return <ImagePicker key={field.key} label={original?'Replacement photo':field.label} name={field.key} value={selected} assets={assets} room={section==='rooms'} original={original}/>;
  }
  if(current&&field.key==='published')return <label key={field.key} className="check wide"><input type="checkbox" name="published" defaultChecked={Boolean(existing)}/>{existing?'Published':'Publish this replacement'} &middot; {current.locations.map(place=>place.label).join(' / ')}</label>;
  if(current&&field.key==='slug')return <input key={field.key} type="hidden" name={field.key} value={value}/>;
  if(slot&&!['introduction','garden','reservation-cta','rooms'].includes(slot.slug)&&field.key==='body')return <input key={field.key} type="hidden" name={field.key} value={value}/>;

  const options=field.type==='room'?rooms:field.choices?.map(choice=>({id:choice,label:choice}));
  return <label key={field.key} className={field.type==='checkbox'?'check':field.type==='textarea'||field.type==='json'?'wide':undefined}>
   {field.type==='checkbox'?<><input type="checkbox" name={field.key} defaultChecked={Boolean(existing)}/>{field.label}</>:<>{field.label}{options?
    <select name={field.key} defaultValue={value} required={!field.optional}><option value="">Select</option>{options.map(option=><option key={option.id} value={option.id}>{option.label}</option>)}</select>:
    field.type==='textarea'||field.type==='json'?<textarea name={field.key} defaultValue={field.type==='json'?JSON.stringify(existing??{},null,2):value} rows={4} required={!field.optional}/>:
    <input name={field.key} type={field.type||'text'} defaultValue={value} min={field.min} max={field.max} step={field.key==='size_m2'?'any':undefined} required={!field.optional}/>
   }</>}
  </label>;
 })}
 {current&&!row?.published&&<p className="wide">Leave unchecked to save a draft and keep the current website unchanged.</p>}
 <div className="wide"><button className="button dark">Save {definition.title.toLowerCase()}</button></div>
 </form>;
}

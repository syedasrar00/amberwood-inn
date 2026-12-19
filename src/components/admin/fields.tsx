import {ImagePicker,type Asset} from './image-picker';
import {modules} from '@/features/administration/modules';
import {saveModule} from '@/features/administration/actions';
type Option={id:string;label:string};
export function Fields({section,row,media=[],rooms=[]}:{section:string;row?:Record<string,unknown>;media?:Asset[];rooms?:Option[]}){
 const definition=modules[section];
 return <form action={saveModule.bind(null,section,row?.id?String(row.id):null)} className="form-grid">
 {definition.fields.map(field=>{
  const existing=row?.[field.key];
  const value=existing==null?(field.key==='display_order'?'0':''):String(existing);
  if(field.type==='media')return <ImagePicker key={field.key} label={field.label} name={field.key} value={value} assets={media} room={section==='rooms'}/>;
  const options=field.type==='room'?rooms:field.choices?.map(choice=>({id:choice,label:choice}));
  return <label key={field.key} className={field.type==='checkbox'?'check':field.type==='textarea'||field.type==='json'?'wide':undefined}>
   {field.type==='checkbox'?<><input type="checkbox" name={field.key} defaultChecked={Boolean(existing)}/>{field.label}</>:<>{field.label}{options?
    <select name={field.key} defaultValue={value} required={!field.optional}><option value="">Select</option>{options.map(option=><option key={option.id} value={option.id}>{option.label}</option>)}</select>:
    field.type==='textarea'||field.type==='json'?<textarea name={field.key} defaultValue={field.type==='json'?JSON.stringify(existing??{},null,2):value} rows={4} required={!field.optional}/>:
    <input name={field.key} type={field.type||'text'} defaultValue={value} min={field.min} max={field.max} step={field.key==='size_m2'?'any':undefined} required={!field.optional}/>
   }</>}
  </label>;
 })}
 <div className="wide"><button className="button dark">Save {definition.title.toLowerCase()}</button></div>
 </form>;
}

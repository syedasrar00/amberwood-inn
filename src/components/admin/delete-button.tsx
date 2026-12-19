'use client';

import {useActionState,useId,useRef} from 'react';
import {Trash2} from 'lucide-react';
import {deleteRecord} from '@/features/administration/delete';

type Props={section:string;id:string;version:string;label:string;published?:boolean};
function impact(section:string,published?:boolean){
 switch(section){
  case 'rooms':return 'Rooms with linked records cannot be deleted. To keep reservation history, archive the room instead.';
  case 'pricing':return 'Future quotes will use the next applicable rate or base price. Existing reservation totals are preserved.';
  case 'availability':return 'The blocked rooms will return to availability for these dates.';
  case 'enquiries':return 'This removes the resolved message and its contact details. Delivery logs are retained.';
  case 'media':return 'Unused uploaded files are permanently removed from storage. Original website files are preserved.';
  default:return published?'This changes the public site immediately. Built-in content may reappear. Library photos are kept.':'This draft will be removed. Library photos are kept.';
 }
}
export function DeleteButton({section,id,version,label,published}:Props){
 const dialog=useRef<HTMLDialogElement>(null);
 const title=useId();
 const [error,action,pending]=useActionState(deleteRecord,'');
 return <>
 <button className="delete-link" type="button" onClick={()=>dialog.current?.showModal()} aria-label={'Delete '+label}>
 <Trash2 size={15} aria-hidden/>Delete</button>
 <dialog className="delete-dialog" ref={dialog} aria-labelledby={title} onCancel={event=>{if(pending)event.preventDefault()}}>
 <form action={action}>
 <input type="hidden" name="section" value={section}/>
 <input type="hidden" name="id" value={id}/>
 <input type="hidden" name="version" value={version}/>
 <h2 id={title}>Delete {label}?</h2>
 <p>{impact(section,published)}</p>
 <p><strong>This cannot be undone.</strong></p>
 {error&&<p role="alert" className="form-error">{error}</p>}
 <div className="actions">
 <button className="button outline" type="button" disabled={pending} onClick={()=>dialog.current?.close()}>Cancel</button>
 <button className="button confirm-delete" name="confirm" value="yes" type="submit" disabled={pending}>{pending?'Deleting...':'Delete permanently'}</button>
 </div>
 </form></dialog></>
}

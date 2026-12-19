import {requireTeam} from '@/lib/auth';
import {statuses} from '@/features/administration/modules';
import {csvCell} from '@/lib/csv';

export async function GET(request:Request){
 const {db}=await requireTeam();
 const params=new URL(request.url).searchParams;
 const status=params.get('status')||'';
 const q=(params.get('q')||'').trim().slice(0,100).replace(/[%_\\]/g,'');
 const keys=['reference','full_name','email','phone','status','check_in','check_out','room_count','currency','estimated_total'] as const;
 const rows=[];
 for(let offset=0;;offset+=500){
  let query=db.from('reservations').select('reference,full_name,email,phone,status,check_in,check_out,room_count,currency,estimated_total').order('id').range(offset,offset+499);
  if(statuses.includes(status))query=query.eq('status',status);
  if(q)query=query.ilike(q.toUpperCase().startsWith('AMB-')?'reference':'full_name','%'+q+'%');
  const {data,error}=await query;
  if(error)return new Response('Export unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
  rows.push(...data.map(row=>keys.map(key=>csvCell(row[key])).join(',')));
  if(data.length<500)break;
 }
 return new Response([keys.join(','),...rows].join('\r\n'),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="amberwood-reservations.csv"','Cache-Control':'private, no-store'}});
}


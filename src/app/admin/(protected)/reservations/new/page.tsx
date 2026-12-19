import {randomUUID} from 'node:crypto';
import Link from 'next/link';
import {requireTeam} from '@/lib/auth';
import {manualBooking} from '@/features/administration/operations';

export default async function ManualBooking({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const [{db},query]=await Promise.all([requireTeam(),searchParams]);
 const {data}=await db.from('room_types').select('id,name').eq('archived',false).eq('published',true).order('name');
 return <><Link className="underline" href="/admin/reservations">Reservations</Link><h1>Record offline booking</h1><p>Recording a confirmed offline booking reduces availability for the selected dates.</p>{query.error&&<p className="form-error" role="alert">Booking could not be saved. Review availability and booking details.</p>}
 <form className="form-grid" action={manualBooking}><input type="hidden" name="idempotency" value={randomUUID()}/>
 <label className="wide">Room<select required name="room"><option value="">Choose a room</option>{data?.map(room=><option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
 <label>Check-in<input type="date" name="checkIn" required/></label><label>Check-out<input type="date" name="checkOut" required/></label>
 <label>Rooms<input type="number" name="rooms" min="1" max="20" defaultValue="1" required/></label><label>Adults<input type="number" name="adults" min="1" max="600" defaultValue="2" required/></label><label>Children<input type="number" name="children" min="0" max="600" defaultValue="0" required/></label>
 <label>Name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label><label>Phone<input name="phone" type="tel" required/></label>
 <label>Preferred contact<select name="preferred"><option>email</option><option>phone</option><option>whatsapp</option></select></label><label className="wide">Special requests<textarea name="requests" rows={3}/></label>
 <label className="check wide"><input type="checkbox" name="consent" required/>The guest agreed to the handling of their booking information.</label><button className="button dark">Record confirmed booking</button></form></>;
}


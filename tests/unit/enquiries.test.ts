import {describe,expect,it} from 'vitest';
import {hotelDate,reservationSchema,staySchema} from '../../src/features/reservations/validation';
import {csvCell} from '../../src/lib/csv';
import {stayMessage,whatsapp} from '../../src/lib/whatsapp';
const stay={room:'14af3649-0000-4000-a000-000000000001',checkIn:'2027-02-27',checkOut:'2027-03-02',adults:'2',children:'0',rooms:'1'};
const request={...stay,name:'Example Guest',email:'guest@example.com',phone:'+91 98765 43210',website:'',consent:'on',requests:'',preferred:'email',idempotency:stay.room};
describe('guest input',()=>{
 it('validates a complete request and rejects invalid contact details and consent',()=>{
  expect(reservationSchema.parse(request).adults).toBe(2);
  expect(reservationSchema.safeParse({...request,email:'bad',consent:'off'}).success).toBe(false);
  expect(reservationSchema.safeParse({...request,website:'spam'}).success).toBe(false);
  expect(reservationSchema.safeParse({...request,phone:'((((()))'}).success).toBe(false);
 });
 it('checks real dates, a bounded stay, and adults per room',()=>{
  expect(staySchema.safeParse({...stay,checkIn:'2027-02-29'}).success).toBe(false);
  expect(staySchema.safeParse({...stay,checkOut:stay.checkIn}).success).toBe(false);
  expect(staySchema.safeParse({...stay,checkOut:'2027-11-30'}).success).toBe(false);
  expect(staySchema.safeParse({...stay,rooms:'3'}).success).toBe(false);
  expect(hotelDate('Asia/Kolkata',new Date('2027-02-26T19:00:00Z'))).toBe('2027-02-27');
 });
});
it('normalizes WhatsApp links and encodes structured messages',()=>{
 const message=stayMessage({room:'Garden & Oak',checkIn:stay.checkIn,checkOut:stay.checkOut,adults:2,children:0,rooms:1});
 const url=new URL(whatsapp('+91 (98765) 43210',message)!);
 expect(url.pathname).toBe('/919876543210');
 expect(url.searchParams.get('text')).toBe(message);
 expect(whatsapp('javascript:12345678',message)).toBeNull();
});
it('quotes CSV cells and neutralizes formulas',()=>{
 expect(csvCell('  =1+1')).toBe('"\'  =1+1"');
 expect(csvCell('a,"b"')).toBe('"a,""b"""');
});


import {availabilitySchema} from '../../src/features/reservations/validation';
it('builds a staff message without assigning a room and validates the dates and consent',()=>{
 const data={...request,room:undefined,requests:'Late arrival'};
 const parsed=availabilitySchema.parse(data);
 expect(parsed.message).toContain('2027-02-27 to 2027-03-02');
 expect(parsed.message).toContain('Adults: 2, children: 0, rooms: 1');
 expect(parsed.message).toContain('Late arrival');
 for(const invalid of [{checkOut:data.checkIn},{rooms:'3'},{consent:''},{website:'spam'}]){
  expect(availabilitySchema.safeParse({...data,...invalid}).success).toBe(false);
 }
});

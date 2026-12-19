import {differenceInCalendarDays, isValid, parseISO} from 'date-fns';
import {z} from 'zod';

const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value=>isValid(parseISO(value)),'Enter a valid date.');
const count=(minimum:number,maximum:number)=>z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(minimum).max(maximum));
const dates=z.object({checkIn:date,checkOut:date,adults:count(1,600),children:count(0,600),rooms:count(1,20)}).superRefine((value,ctx)=>{
 const nights=differenceInCalendarDays(parseISO(value.checkOut),parseISO(value.checkIn));
 if(nights<1||nights>90)ctx.addIssue({code:'custom',path:['checkOut'],message:'Choose a stay of 1 to 90 nights.'});
 if(value.adults<value.rooms)ctx.addIssue({code:'custom',path:['adults'],message:'Include at least one adult per room.'});
});
export const staySchema=dates.safeExtend({room:z.uuid()});
const person={name:z.string().trim().min(2).max(120),email:z.email().max(254),website:z.literal('')};
export const guestSchema=z.object({name:person.name,email:person.email,phone:z.string().trim().regex(/^\+?[\d ()-]{8,25}$/).refine(value=>value.replace(/\D/g,'').length>=8&&value.replace(/\D/g,'').length<=15),
 requests:z.string().trim().max(2000),preferred:z.enum(['email','phone','whatsapp'])});
export const reservationSchema=staySchema.safeExtend({...guestSchema.shape,website:person.website,consent:z.literal('on'),idempotency:z.uuid()});
export const contactSchema=z.object({...person,message:z.string().trim().min(10).max(2500),consent:z.literal('on')});
export function hotelDate(timeZone:string,now=new Date()) {
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(type=>parts.find(part=>part.type===type)?.value).join('-');
}
export type Quote={nights:number;rates:{date:string;rate:number}[];subtotal:number;tax:number;total:number;currency:string;room:string};
export type EnquiryState={error?:string;reference?:string;quote?:Quote;chat?:string};



export const availabilitySchema=dates.safeExtend({...person,consent:z.literal('on'),requests:z.string().trim().max(2000)}).transform(value=>({
 name:value.name,email:value.email,
 message:['Availability request',value.checkIn+' to '+value.checkOut,'Adults: '+value.adults+', children: '+value.children+', rooms: '+value.rooms,value.requests].filter(Boolean).join('\n'),
 checkIn:value.checkIn
}));

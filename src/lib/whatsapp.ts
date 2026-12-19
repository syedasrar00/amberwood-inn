export function whatsapp(number:string|undefined|null,message:string) {
 const raw=number?.trim() ?? '';
 if (!/^\+?[\d\s()-]+$/.test(raw)) return null;
 const digits=raw.replace(/\D/g,'');
 if (!/^[1-9]\d{7,14}$/.test(digits)) return null;
 return 'https://wa.me/'+digits+'?text='+encodeURIComponent(message);
}
export function stayMessage(stay:{reference?:string;room:string;checkIn:string;checkOut:string;adults:number;children:number;rooms:number;total?:string}) {
 return ['Hello Amberwood Inn,','','I would like to enquire about a room reservation.','',stay.reference && 'Reservation Reference: '+stay.reference,'Room: '+stay.room,'Check-in: '+stay.checkIn,'Check-out: '+stay.checkOut,'Adults: '+stay.adults,'Children: '+stay.children,'Rooms: '+stay.rooms,stay.total && 'Estimated Total: '+stay.total,'','Please confirm availability and booking details.','','Thank you.'].filter(line=>line!==undefined).join('\n');
}


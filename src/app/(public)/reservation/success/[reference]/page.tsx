import Link from 'next/link';
import {notFound} from 'next/navigation';
import {cookies} from 'next/headers';
import {PageHead} from '@/components/public/page-head';
import {money} from '@/features/content/public';

export const metadata={title:'Enquiry received',robots:{index:false,follow:false}};
export default async function Receipt({params}:{params:Promise<{reference:string}>}){
 const {reference}=await params;
 if(!/^AMB-\d{4}-[A-F0-9]{6}$/.test(reference))notFound();
 const saved=(await cookies()).get('amberwood_'+reference)?.value;
 if(!saved)notFound();
 let receipt:{chat?:string;total:number;currency:string};
 try {receipt=JSON.parse(saved);} catch {notFound();}
 return <><PageHead title="Enquiry Received"/><section className="wrap section prose">
 <p>Reference <strong>{reference}</strong></p>
 <p>Thank you for choosing Amberwood Inn. Your reservation enquiry has been received. Our team will contact you to confirm availability and finalize your stay.</p>
 <p>Estimated stay total including applicable tax: <strong>{money(receipt.total,receipt.currency)}</strong>. Your booking is pending confirmation.</p>
 <div className="actions mt-5">{receipt.chat?.startsWith('https://wa.me/')&&<a className="button dark" href={receipt.chat}>Follow up on WhatsApp</a>}<Link className="button outline" href="/">Return Home</Link></div>
 </section></>;
}


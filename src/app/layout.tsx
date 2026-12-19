import type {Metadata} from 'next';
import localFont from 'next/font/local';
import './globals.css';

const heading=localFont({src:[{path:'./fonts/cormorant.woff2',weight:'300 700',style:'normal'},{path:'./fonts/cormorant-italic.woff2',weight:'300 700',style:'italic'}],variable:'--heading',display:'swap'});
const body=localFont({src:'./fonts/inter.woff2',weight:'100 900',variable:'--body',display:'swap'});
export const metadata:Metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),title:{default:'Amberwood Inn | Where Every Stay Feels Like Home',template:'%s | Amberwood Inn'},description:'Discover Amberwood Inn, a boutique hotel with warm interiors and landscaped gardens.'};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en" className={heading.variable+' '+body.variable}><body>{children}</body></html>;
}


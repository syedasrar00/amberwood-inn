import {NextResponse} from 'next/server';
import {sessionClient} from '@/lib/supabase/server';
export async function GET(request:Request){
 const url=new URL(request.url);const db=await sessionClient();
 const token=url.searchParams.get('token_hash');const code=url.searchParams.get('code');
 const result=db&&token?await db.auth.verifyOtp({type:'recovery',token_hash:token}):db&&code?await db.auth.exchangeCodeForSession(code):null;
 return NextResponse.redirect(new URL('/admin/login?'+(result&&!result.error?'change=1':'error=1'),process.env.NEXT_PUBLIC_SITE_URL||url.origin));
}


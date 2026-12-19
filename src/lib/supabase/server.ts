import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {createClient} from '@supabase/supabase-js';
import {cookies} from 'next/headers';

export function config() {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 return url && key ? {url,key} : null;
}
export async function sessionClient() {
 const values=config();
 if (!values) return null;
 const store=await cookies();
 return createServerClient(values.url,values.key,{cookies:{getAll:()=>store.getAll(),setAll:(values)=>{
  try { for (const {name,value,options} of values) store.set(name,value,options); } catch { /* Proxy refreshes rendering sessions. */ }
 }}});
}
export function publicClient() {
 const values=config();
 return values ? createClient(values.url,values.key,{auth:{persistSession:false}}) : null;
}
export function privilegedClient() {
 const values=config();
 const secret=process.env.SUPABASE_SECRET_KEY;
 return values && secret ? createClient(values.url,secret,{auth:{persistSession:false,autoRefreshToken:false}}) : null;
}


'use server';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {sessionClient} from '@/lib/supabase/server';
export async function login(form:FormData){
 const db=await sessionClient();const email=z.email().safeParse(form.get('email'));const password=form.get('password');
 if(!db||!email.success||typeof password!=='string'||password.length>512)redirect('/admin/login?error=1');
 const {error}=await db.auth.signInWithPassword({email:email.data,password});
 if(error)redirect('/admin/login?error=1');
 redirect('/admin');
}
export async function reset(form:FormData){
 const db=await sessionClient();const email=z.email().safeParse(form.get('email'));
 if(db&&email.success)await db.auth.resetPasswordForEmail(email.data,{redirectTo:new URL('/auth/recovery',process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000').toString()});
 redirect('/admin/login?reset=1');
}
export async function logout(){
 const db=await sessionClient();await db?.auth.signOut();redirect('/admin/login');
}
export async function updatePassword(form:FormData){
 const db=await sessionClient();const password=z.string().min(12).max(128).safeParse(form.get('password'));
 if(!db||!password.success)redirect('/admin/login?change=1&error=1');
 const {error}=await db.auth.updateUser({password:password.data});
 if(error)redirect('/admin/login?error=1');
 await db.auth.signOut();redirect('/admin/login?changed=1');
}


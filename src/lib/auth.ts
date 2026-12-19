import 'server-only';
import {redirect} from 'next/navigation';
import {sessionClient} from '@/lib/supabase/server';

export async function requireTeam(adminOnly=false) {
 const db=await sessionClient();
 if (!db) redirect('/admin/login');
 const {data}=await db.auth.getUser();
 if (!data.user) redirect('/admin/login');
 const {data:profile}=await db.from('profiles').select('role').eq('id',data.user.id).maybeSingle();
 if (!profile || !['admin','staff'].includes(profile.role)) redirect('/admin/login?denied=1');
 if (adminOnly && profile.role!=='admin') redirect('/admin');
 return {db,user:data.user,role:profile.role as 'admin'|'staff'};
}


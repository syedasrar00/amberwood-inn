import {AdminNav} from '@/components/admin/navigation';
import {requireTeam} from '@/lib/auth';
import {logout} from '@/features/authentication/actions';

export default async function AdminLayout({children}:{children:React.ReactNode}){
 const {role}=await requireTeam();
 return <div className="admin-shell"><AdminNav admin={role==='admin'}><form action={logout}><button className="button outline">Sign out</button></form></AdminNav><main className="admin-main">{children}</main></div>;
}

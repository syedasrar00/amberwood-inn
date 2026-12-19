import Link from 'next/link';
import {login,reset,updatePassword} from '@/features/authentication/actions';
import {config} from '@/lib/supabase/server';
export default async function Login({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const query=await searchParams;
 return <main className="admin-login"><Link href="/" className="wordmark">Amberwood Inn</Link><h1>{query.change?'Choose a new password':'Administration'}</h1>
 {!config()&&<p className="notice">Configure Supabase to enable administrator sign-in.</p>}
 {(query.error||query.denied)&&<p role="alert" className="form-error">Sign-in or account action could not be completed.</p>}
 {query.reset&&<p role="status">If this address belongs to an account, a recovery message will arrive.</p>}
 {query.changed&&<p role="status">Password updated. Sign in with your new password.</p>}
 <form action={query.change?updatePassword:login} className="form-grid">
 {!query.change&&<label className="wide">Email<input name="email" type="email" autoComplete="username" required/></label>}
 <label className="wide">{query.change?'New password':'Password'}<input name="password" type="password" autoComplete={query.change?'new-password':'current-password'} minLength={query.change?12:undefined} required/></label>
 <button className="button dark">{query.change?'Update password':'Sign in'}</button>
 </form>
 {!query.change&&<details className="notice"><summary>Reset password</summary><form className="form-grid" action={reset}><label className="wide">Account email<input type="email" name="email" required/></label><button className="button outline">Send reset link</button></form></details>}
 </main>;
}


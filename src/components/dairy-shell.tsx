import {Link, useNavigate, type ErrorComponentProps} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {toast} from 'sonner';
import {LogOut, Sun, ArrowUpRight} from 'lucide-react';
import type {ReactNode} from 'react';
export function Brand() {return <div className="brand"><span className="brand-name">gokula<span className="brand-dot">.</span></span><span className="brand-sub">FRESH DAIRY</span></div>}
export function Shell({children,name,role}:{children:ReactNode;name:string;role:string}) {
 const qc=useQueryClient();const navigate=useNavigate();
 async function out(){await qc.cancelQueries();qc.clear();const {error}=await supabase.auth.signOut();if(error){toast.error(error.message);return;}toast.success('You have signed out.');await navigate({to:'/login',replace:true});}
 return <><header className="topbar"><div className="topbar-inner"><Link to="/" aria-label="Gokula Fresh Dairy home"><Brand/></Link><span className="location">Vijayanagar, Mysuru <span className="location-dot">•</span> Fresh every morning</span><button className="button quiet" onClick={out}><LogOut size={18}/> Sign out</button></div></header><main className="app-main"><div className="account-line"><span><Sun size={18}/> A fresh start to your day</span><span>{name} <span className="role-tag">{role}</span></span></div>{children}</main><footer className="footer"><Brand/><p>Good milk. Good mornings.</p><span>Made for our neighbourhood <ArrowUpRight size={14}/></span></footer></>;
}
export function Loading(){return <div className="app-main" aria-label="Loading your dairy"><div className="skeleton skeleton-title"/><div className="stats">{[1,2,3,4].map(n=><div key={n} className="skeleton skeleton-card"/>)}</div><div className="skeleton skeleton-list"/></div>}
export function Empty({title,detail}:{title:string;detail:string}){return <div className="empty"><Sun size={32}/><h3>{title}</h3><p>{detail}</p></div>}
export function DairyError({error,reset}:ErrorComponentProps){return <main className="app-main"><Brand/><div className="panel empty"><h1>Let’s try that again</h1><p>{error instanceof Error ? error.message : 'Something went wrong. Please try again.'}</p><button className="button primary" onClick={reset}>Try again</button><Link className="button quiet" to="/login">Back to sign in</Link></div></main>}

import type { Database } from '@/integrations/supabase/types';
export type Role = 'owner' | 'staff' | 'household';
export type Household = Database['public']['Tables']['households']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
export function homeFor(role: string): '/owner' | '/staff' | '/household' { return role === 'owner' ? '/owner' : role === 'staff' ? '/staff' : '/household'; }
export function mayOpen(role: string, page: Role) { return role === 'owner' || role === page; }
export function todayIST(now = new Date()) { return new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata', year:'numeric', month:'2-digit',day:'2-digit'}).format(now); }
export function addDay(day: string, amount: number) { const d = new Date(`${day}T12:00:00Z`); d.setUTCDate(d.getUTCDate()+amount); return d.toISOString().slice(0,10); }
export function shortDate(day: string) { return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',timeZone:'Asia/Kolkata'}).format(new Date(`${day}T00:00:00+05:30`)); }
export function money(n: number | null) { return `Rs ${new Intl.NumberFormat('en-IN',{maximumFractionDigits:2}).format(n ?? 0)}`; }
export function isPaused(day: string, pauses: {start_date: string;end_date: string}[]) { return pauses.some(p => p.start_date <= day && p.end_date >= day); }
export function deliveryAllowed(day: string, today: string, paused: boolean) { return day <= today && !paused; }
export function canDeletePause(start: string, today: string) { return start > today; }
export function canResumePause(start: string, end: string, today: string) { return start <= today && end > today; }
export function deliveryInsert(household_id: string, delivery_date: string, status: 'delivered'|'missed') { return {household_id,delivery_date,status}; }
export function pageHead(label: string) { const title = `${label} · Gokula Fresh Dairy`; const description = 'Morning milk, made simple. Manage deliveries, pauses and monthly bills for Gokula Fresh Dairy, Mysuru.'; return {meta:[{title},{name:'description',content:description},{property:'og:title',content:title},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}; }

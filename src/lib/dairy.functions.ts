import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { todayIST, deliveryAllowed, isPaused, canDeletePause, canResumePause, deliveryInsert } from './dairy';
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s => !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s, 'Choose a valid date.');
const query = z.object({month:date.optional(),day:date.optional()});
export const getDairy = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(query).handler(async ({context,data}) => {
  const db=context.supabase;
  const profileResult=await db.from('profiles').select('*').eq('id',context.userId).single();
  if(profileResult.error) throw new Error('Your dairy profile is not ready. Please ask the owner to link your account.');
  const profile=profileResult.data;
  if(!['owner','staff','household'].includes(profile.role)) throw new Error('Your account does not have a dairy role. Please contact the owner.');
  const today=todayIST(); const month=(data.month ?? today).slice(0,7)+'-01';
  const end=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5,7)),0)).toISOString().slice(0,10);
  const day=data.day ?? today;
  let h=db.from('households').select('*',{count:'exact'}).order('name').range(0,999);
  let d=db.from('deliveries').select('*',{count:'exact'}).gte('delivery_date',month).lte('delivery_date',end).order('delivery_date',{ascending:false}).range(0,999);
  let p=db.from('pauses').select('*',{count:'exact'}).gte('end_date',month).order('start_date').range(0,999);
  let b=db.from('monthly_bills').select('*',{count:'exact'}).eq('month',month).order('name').range(0,999);
  let daily=db.from('deliveries').select('*',{count:'exact'}).eq('delivery_date',day).order('id').range(0,999);
  if(profile.role==='household') { const id=profile.household_id ?? '00000000-0000-0000-0000-000000000000'; h=h.eq('id',id); d=d.eq('household_id',id); p=p.eq('household_id',id); b=b.eq('household_id',id); daily=daily.eq('household_id',id); }
  const [households,deliveries,pauses,bills,dayDeliveries]=await Promise.all([h,d,p,profile.role==='staff'?Promise.resolve({data:[],error:null,count:0}):b,daily]);
  for(const r of [households,deliveries,pauses,bills,dayDeliveries]) { if(r.error) throw new Error(r.error.message); if((r.count ?? 0)>1000) throw new Error('There are too many records for this view. Please choose a smaller date range.'); }
  return {profile,today,month,day,households:households.data ?? [],deliveries:deliveries.data ?? [],pauses:pauses.data ?? [],bills:bills.data ?? [],dayDeliveries:dayDeliveries.data ?? []};
});
const action=z.discriminatedUnion('kind',[
  z.object({kind:z.literal('delivery'),household_id:z.string().uuid(),day:date,status:z.enum(['delivered','missed'])}),
  z.object({kind:z.literal('undo'),id:z.string().uuid()}),
  z.object({kind:z.literal('pause'),household_id:z.string().uuid(),start:date,end:date}),
  z.object({kind:z.literal('resume'),id:z.string().uuid()}),
  z.object({kind:z.literal('delete-pause'),id:z.string().uuid()}),
  z.object({kind:z.literal('bill'),household_id:z.string().uuid(),month:date,paid:z.boolean()}),
  z.object({kind:z.literal('household'),id:z.string().uuid().optional(),name:z.string().trim().min(1),email:z.union([z.string().email(),z.literal('')]),area:z.string().trim().min(1),litres_per_day:z.number().positive(),rate_per_litre:z.number().positive(),active:z.boolean()})
]);
export type DairyAction=z.infer<typeof action>;
export const changeDairy=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(action).handler(async ({context,data}) => {
  const db=context.supabase; const {data:profile,error}=await db.from('profiles').select('*').eq('id',context.userId).single();
  if(error || !profile) throw new Error('Your dairy profile is not ready.');
  const today=todayIST();
  const owner=profile.role==='owner'; const staff=profile.role==='staff';
  const owns=(id:string)=>owner || (profile.role==='household' && profile.household_id===id);
  if(data.kind==='delivery') {
    if(!owner && !staff) throw new Error('Only the owner or delivery staff can mark a delivery.');
    const p=await db.from('pauses').select('start_date,end_date').eq('household_id',data.household_id).lte('start_date',data.day).gte('end_date',data.day);
    if(p.error) throw new Error(p.error.message);
    if(!deliveryAllowed(data.day,today,isPaused(data.day,p.data))) throw new Error(data.day>today?'You cannot mark a future delivery.':'This household is paused on this day.');
    const r=await db.from('deliveries').insert(deliveryInsert(data.household_id,data.day,data.status)); if(r.error) throw new Error(r.error.message);
  } else if(data.kind==='undo') {
    if(!owner && !staff) throw new Error('Only the owner or delivery staff can undo a delivery.');
    const r=await db.from('deliveries').delete().eq('id',data.id).select('id').single(); if(r.error) throw new Error(r.error.message);
  } else if(data.kind==='pause') {
    if(!owns(data.household_id)) throw new Error('You can only pause your own milk delivery.');
    if(data.start<=today) throw new Error('A pause must start tomorrow or later.');
    if(data.end<data.start) throw new Error('The end date must be on or after the start date.');
    const r=await db.from('pauses').insert({household_id:data.household_id,start_date:data.start,end_date:data.end}); if(r.error) throw new Error(r.error.message);
  } else if(data.kind==='resume' || data.kind==='delete-pause') {
    const r=await db.from('pauses').select('*').eq('id',data.id).single(); if(r.error) throw new Error(r.error.message);
    if(!owns(r.data.household_id)) throw new Error('You can only change your own pause.');
    if(data.kind==='resume') { if(!canResumePause(r.data.start_date,r.data.end_date,today)) throw new Error('Only an active pause can be resumed.'); const u=await db.from('pauses').update({end_date:today}).eq('id',data.id).select('id').single(); if(u.error) throw new Error(u.error.message); }
    else { if(!canDeletePause(r.data.start_date,today)) throw new Error('Only a pause that has not started can be deleted.'); const u=await db.from('pauses').delete().eq('id',data.id).select('id').single(); if(u.error) throw new Error(u.error.message); }
  } else if(data.kind==='bill') {
    if(!owner) throw new Error('Only the owner can change a payment.');
    const r=await db.from('bill_status').upsert({household_id:data.household_id,month:data.month.slice(0,7)+'-01',paid:data.paid,paid_at:data.paid?new Date().toISOString():null},{onConflict:'household_id,month'}); if(r.error) throw new Error(r.error.message);
  } else {
    if(!owner) throw new Error('Only the owner can change households.');
    const row={name:data.name,email:data.email || null,area:data.area,litres_per_day:data.litres_per_day,rate_per_litre:data.rate_per_litre,active:data.active};
    const r=data.id?await db.from('households').update(row).eq('id',data.id).select('id').single():await db.from('households').insert(row); if(r.error) throw new Error(r.error.message);
  }
  return {ok:true};
});

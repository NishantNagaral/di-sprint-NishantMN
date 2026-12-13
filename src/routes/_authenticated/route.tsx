import {createFileRoute,Outlet,redirect} from '@tanstack/react-router';
import {supabase} from '@/integrations/supabase/client';
import {z} from 'zod';
import {Loading} from '@/components/dairy-shell';
export const Route=createFileRoute('/_authenticated')({ssr:false,validateSearch:z.object({tab:z.string().optional(),q:z.string().optional(),month:z.string().regex(/^\d{4}-\d{2}$/).optional().catch(undefined),day:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().catch(undefined)}),beforeLoad:async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user)throw redirect({to:'/login'});const {data:profile,error}=await supabase.from('profiles').select('*').eq('id',user.id).single();if(error || !profile)throw new Error('Your dairy profile is not ready. Please ask the owner to link your account.');return {profile};},component:Outlet,pendingComponent:Loading});

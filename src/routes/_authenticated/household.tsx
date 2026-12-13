import {createFileRoute,redirect} from '@tanstack/react-router';
import {DairyDashboard} from '@/components/dairy-dashboard';
import {Loading,DairyError,Empty} from '@/components/dairy-shell';
import {dairyOptions} from '@/lib/dairy-query';
import {mayOpen,homeFor,pageHead} from '@/lib/dairy';
export const Route=createFileRoute('/_authenticated/household')({head:()=>pageHead('Household'),loaderDeps:({search})=>({month:search.month,day:search.day}),beforeLoad:({context})=>{if(!mayOpen(context.profile.role,'household'))throw redirect({to:homeFor(context.profile.role)});},loader:({context,deps})=>context.queryClient.ensureQueryData(dairyOptions(deps.month,deps.day)),pendingComponent:Loading,errorComponent:DairyError,notFoundComponent:()=> <Empty title="Nothing here yet" detail="Please go back to your dairy home."/>,component:()=> <DairyDashboard role="household"/>});

import {createFileRoute,redirect} from '@tanstack/react-router';
import {pageHead} from '@/lib/dairy';
export const Route=createFileRoute('/')({head:()=>pageHead('Welcome'),beforeLoad:()=>{throw redirect({to:'/login'});},component:()=>null});

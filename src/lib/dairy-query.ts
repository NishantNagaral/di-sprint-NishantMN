import {queryOptions} from '@tanstack/react-query';
import {getDairy} from './dairy.functions';
export const dairyOptions=(month?:string,day?:string)=>queryOptions({queryKey:['dairy',month ?? '',day ?? ''],queryFn:()=>getDairy({data:{...(month?{month:month+'-01'}:{}),...(day?{day}:{})}}),staleTime:30_000});

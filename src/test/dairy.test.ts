import {describe,it,expect} from 'vitest';
import {todayIST,deliveryAllowed,deliveryInsert,isPaused,canDeletePause,canResumePause,mayOpen,homeFor,money} from '@/lib/dairy';
describe('Dairy business rules',()=>{
 it('uses the next Indian day even while UTC is the previous day',()=>expect(todayIST(new Date('2026-12-05T19:00:00Z'))).toBe('2026-12-06'));
 it('blocks future deliveries',()=>expect(deliveryAllowed('2026-12-06','2026-12-05',false)).toBe(false));
 it('blocks both delivery statuses on a paused day',()=>expect(deliveryAllowed('2026-12-05','2026-12-05',true)).toBe(false));
 it('allows a non-paused past delivery',()=>expect(deliveryAllowed('2026-12-04','2026-12-05',false)).toBe(true));
 it('sends only the three requested delivery fields',()=>expect(deliveryInsert('household','2026-12-05','delivered')).toEqual({household_id:'household',delivery_date:'2026-12-05',status:'delivered'}));
 it('includes both boundary days in a milk pause',()=>{const pauses=[{start_date:'2026-12-05',end_date:'2026-12-07'}];expect(isPaused('2026-12-05',pauses)).toBe(true);expect(isPaused('2026-12-07',pauses)).toBe(true);expect(isPaused('2026-12-08',pauses)).toBe(false);});
 it('deletes only a pause not yet started',()=>{expect(canDeletePause('2026-12-06','2026-12-05')).toBe(true);expect(canDeletePause('2026-12-05','2026-12-05')).toBe(false);});
 it('resumes only an active pause by ending it today',()=>{expect(canResumePause('2026-12-04','2026-12-07','2026-12-05')).toBe(true);expect(canResumePause('2026-12-06','2026-12-07','2026-12-05')).toBe(false);expect(canResumePause('2026-12-04','2026-12-05','2026-12-05')).toBe(false);});
 it('lets owners open every role screen',()=>{expect(mayOpen('owner','staff')).toBe(true);expect(mayOpen('owner','household')).toBe(true);});
 it('does not let staff or households open another role screen',()=>{expect(mayOpen('staff','owner')).toBe(false);expect(mayOpen('household','staff')).toBe(false);});
 it('sends each role to its own page',()=>{expect(homeFor('owner')).toBe('/owner');expect(homeFor('staff')).toBe('/staff');expect(homeFor('household')).toBe('/household');});
 it('formats money as requested',()=>expect(money(1736)).toBe('Rs 1,736'));
});

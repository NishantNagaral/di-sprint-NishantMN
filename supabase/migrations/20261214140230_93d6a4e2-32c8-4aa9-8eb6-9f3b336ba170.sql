GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.households TO authenticated;
GRANT ALL ON public.households TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.deliveries TO authenticated;
GRANT ALL ON public.deliveries TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pauses TO authenticated;
GRANT ALL ON public.pauses TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.bill_status TO authenticated;
GRANT ALL ON public.bill_status TO service_role;

GRANT SELECT ON public.monthly_bills TO authenticated;
GRANT SELECT ON public.monthly_bills TO service_role;
-- Close public survey writes, including requests from previously opened tabs.
-- No participant rows are changed. Owner/admin maintenance remains separate.
revoke execute on function public.submit_seat(smallint,text,text,int,text,text,boolean,text,text,text,boolean,text,text) from public, anon, authenticated;
revoke execute on function public.update_seat(uuid,text,smallint,text,text,int,text,text,boolean,text,text,boolean,text) from public, anon, authenticated;
revoke execute on function public.report_seat(uuid,text,text) from public, anon, authenticated;

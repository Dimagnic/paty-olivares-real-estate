grant usage on schema public to anon, authenticated;
grant select on public.properties, public.property_images, public.site_settings to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.submit_inquiry(public.inquiry_type, text, text, text, text, uuid, jsonb, text) to anon, authenticated;
revoke all on public.leads, public.inquiries, public.property_private_details, public.property_history, public.profiles from anon;

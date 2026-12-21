-- Rename: the Art Gallery is now the Peppino Gallery. Only the label that
-- notifications and emails show for collaboration inquiries changes; the
-- service type stays 'art_gallery', so existing requests are untouched.

create or replace function public.service_label(t public.service_type)
returns text language sql immutable set search_path = ''
as $$
  select case t
    when 'promotion' then 'Event promotion'
    when 'catering' then 'Festival catering'
    when 'photography' then 'Photography'
    when 'videography' then 'Videography'
    when 'aftermovie' then 'Aftermovie'
    when 'art_gallery' then 'Peppino Gallery collaboration'
  end;
$$;

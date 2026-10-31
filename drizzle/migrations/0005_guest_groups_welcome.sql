ALTER TABLE public.rsvps
  ADD COLUMN group_name text NOT NULL DEFAULT '',
  ADD COLUMN welcome text NOT NULL DEFAULT '';
ALTER TABLE public.guestbook
  ADD COLUMN group_name text NOT NULL DEFAULT '';
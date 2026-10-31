ALTER TABLE public.rsvps
  ADD COLUMN phone text NOT NULL DEFAULT '',
  ADD COLUMN max_guests integer NOT NULL DEFAULT 4,
  ADD COLUMN responded boolean NOT NULL DEFAULT true;
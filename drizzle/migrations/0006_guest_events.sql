CREATE TABLE public.guest_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id text NOT NULL,
  rsvp_id uuid REFERENCES public.rsvps(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('sent','opened','responded','guestbook')),
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX guest_events_invitation_idx ON public.guest_events (invitation_id, created_at DESC);
GRANT ALL ON public.guest_events TO service_role;
ALTER TABLE public.guest_events ENABLE ROW LEVEL SECURITY;
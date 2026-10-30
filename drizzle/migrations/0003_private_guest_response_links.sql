CREATE TABLE public.guest_response_links (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 invitation_id text NOT NULL,
 rsvp_id uuid NOT NULL REFERENCES public.rsvps(id) ON DELETE CASCADE,
 token_hash text NOT NULL UNIQUE,
 expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 days')
);
GRANT ALL ON public.guest_response_links TO service_role;
ALTER TABLE public.guest_response_links ENABLE ROW LEVEL SECURITY;
CREATE INDEX guest_response_links_invitation_idx ON public.guest_response_links(invitation_id);
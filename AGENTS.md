<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Imported music uses an authenticated server function with invitation owner verification, validated audio signatures, and durable signed URLs in the existing invitation media bucket; MusicUpload updates the ordinary music preference. Why: personal tracks persist across devices and shared invitations without exposing upload access.
- Guest responses (RSVP, guestbook) are written/read only via server functions in src/lib/responses.functions.ts using the admin client; tables have RLS on with no client policies. Why: no user accounts yet — couples access their dashboard with a secret owner key (hashed in invitation_owners) kept in the editor's local draft, never in the shared link.
- decodeInvitation merges BASE (not DEMO) so shared links never inherit the demo's music or response id.
- The owner-only guest list reuses /reponses and its server-validated invitation key; never expose that list through the guest share URL. Why: guest responses are private to the hosts.
- Account-owned invitations also store a server-derived user_id; authenticated account functions verify ownership before privileged reads or editor key rotation, while legacy owner-key links remain supported. Why: users can recover multiple creations across devices without exposing guest data.
- Root AccountProvider owns the auth identity listener; protected account pages live under _authenticated with client-side gating, and theme switching changes platform tokens only. Why: sessions refresh consistently without changing invitation designs.
- Complete paper invitations use printContent visibility filtering and static sections with flowing A4 pagination, not interactive preview widgets. Why: all visible content must print without clipping or unusable forms.
- Personal guest response links use expiring hashed capabilities scoped to one invitation and RSVP; updates target that existing response. Why: prefilled responses must never be exposed in ordinary share links or duplicate guest rows.
- Guest email buttons prepare individual drafts in the host's mail application until a sender domain is configured. Why: automatic app email requires a verified domain and must not pretend to send.
- Password recovery is handled by the public reset-password page and requires a recovery link plus a validated user. Why: ordinary signed-in sessions must not silently bypass password-change verification.
- The homepage demonstration is an isolated /demo presentation with original decorative assets and no response writes or draft storage. Why: replaying sample invitations must never modify a host’s creations or collect real guest data.
- The demo uses one pauseable elapsed-time sequence with layered HTML scenes; optional portrait files remain session-local object URLs. Why: transitions stay synchronized and uploaded demo photos never enter invitation storage.
- Élite cinematic invitations live in src/lib/elite.ts (model registry) + ElitePlayer (phased CSS sequence over text-free AI backdrops); names/date stay live HTML passed via search params. Why: video-grade look without baking text into images or loading heavy libraries.
- Editor model selection and publication rules live in editor-publication.ts; gallery and Elite selection are exclusive, and shared short links require successful persistence. Why: previews must identify the active model and offline drafts must not masquerade as published invitations.
- Élite player content goes through eliteSections() in src/lib/elite.ts. Why: hidden sections and optional content stay consistent with the standard invitation.
- Homepage carousel and gallery previews share ModelPreview using the actual InvitationCard; model sheets also use InvitationCard, with CSS-only scrolling and no response widgets. Why: displayed covers match the selectable models without collecting guest responses.
- The model catalogue groups compatible templates under their base theme per event, including the original decor, and carries theme/type/template in editor links. Why: users choose a decor before editing without losing event-specific options.
- Craft invitation layouts are rendered by InvitationCard and reused in the opened invitation; the five curated carousel entries carry both theme and optional catalogue template through the model sheet, demo and editor. Why: decorations and palettes stay identical from discovery to customization.
- Personalized Elite MP4 export uses a canvas timeline and client-only Mediabunny H.264/AAC encoding with offline audio at timestamp zero; browsers without hardware H.264 lazy-load a local short-clip FFmpeg WASM fallback with CDN-hosted codec files. Why: video and music remain synchronized without server credentials or fake file renaming.
- Pre-send guests are rsvps rows with responded=false plus phone, max_guests, group_name and welcome; owner-key and account functions add/remove them, GuestBookPanel renders both dashboards, and personal-link submits clamp guests to max_guests. Why: one guest table serves planning and responses.
- Guest timelines are stored as guest_events rows written only by server functions (sent marked by the host, opened/responded/guestbook logged from personal-link actions); notifications are derived client-side from events newer than a per-invitation last-seen timestamp. Why: one auditable history drives statuses, timelines and alerts without extra tables.

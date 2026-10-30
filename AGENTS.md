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
- Guest responses (RSVP, guestbook) are written/read only via server functions in src/lib/responses.functions.ts using the admin client; tables have RLS on with no client policies. Why: no user accounts yet — couples access their dashboard with a secret owner key (hashed in invitation_owners) kept in the editor's local draft, never in the shared link.
- decodeInvitation merges BASE (not DEMO) so shared links never inherit the demo's music or response id.
- The owner-only guest list reuses /reponses and its server-validated invitation key; never expose that list through the guest share URL. Why: guest responses are private to the hosts.
- Complete paper invitations use printContent visibility filtering and static sections with flowing A4 pagination, not interactive preview widgets. Why: all visible content must print without clipping or unusable forms.

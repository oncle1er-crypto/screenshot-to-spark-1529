import { isHidden, visibleInvitation, type Invitation } from "@/lib/invitation";

export function printContent(input: Invitation) {
  const inv = visibleInvitation(input);
  return {
    inv,
    photos: (inv.photos ?? []).filter((p) => p.trim()),
    program: inv.program.filter((p) => p.label.trim()),
    payments: inv.payments.filter((p) => p.number.trim()),
    rsvp: !isHidden(inv, "rsvp"),
    guestbook: !isHidden(inv, "guestbook"),
  };
}
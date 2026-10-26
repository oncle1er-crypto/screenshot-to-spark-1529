import { formatDate, type Invitation } from "@/lib/invitation";

export function InvitationCard({ inv, className = "" }: { inv: Invitation; className?: string }) {
  return (
    <div className={`theme-${inv.theme} ${className}`}>
      <div className="inv inv-pattern relative aspect-[3/4.2] w-full overflow-hidden rounded-sm p-[6%] shadow-luxe">
        <div className="inv-border flex h-full flex-col items-center justify-between border p-[7%] text-center">
          <p className="inv-accent text-[0.6rem] uppercase tracking-[0.35em]">{inv.type}</p>
          <div className="space-y-3">
            <p className="text-xs opacity-80">{inv.hosts}</p>
            <h3 className="font-display text-4xl leading-none italic sm:text-5xl">{inv.title || "Votre titre"}</h3>
            <div className="inv-accent mx-auto text-lg">✦</div>
            <p className="mx-auto max-w-[22ch] text-xs leading-relaxed opacity-85">{inv.message}</p>
          </div>
          <div className="space-y-1">
            <p className="font-display text-lg capitalize">{formatDate(inv.date)}</p>
            <p className="inv-accent text-xs tracking-widest">{inv.time && `${inv.time.replace(":", "H")}`}</p>
            <p className="text-xs font-semibold">{inv.place}</p>
            <p className="text-[0.65rem] opacity-70">{inv.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

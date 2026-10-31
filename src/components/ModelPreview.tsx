import { InvitationCard } from "@/components/InvitationCard";
import { ambianceProps } from "@/lib/ambiance";
import { isHidden, type Invitation } from "@/lib/invitation";

/** Real invitation cover, followed by a read-only programme; no guest writes. */
export function ModelPreview({ inv }: { inv: Invitation }) {
  const amb = ambianceProps(inv.ambiance);
  return (
    <div className={`model-preview theme-${inv.theme} ${amb.className}`} style={amb.style}>
      <InvitationCard inv={inv} />
      {!isHidden(inv, "program") && inv.program.length > 0 && (
        <div className="inv inv-pattern px-[8%] py-8 text-center">
          <p className="inv-accent text-[0.65rem] uppercase">Programme de la journée</p>
          <ol className="mt-6 text-left">
            {inv.program.filter((step) => step.label).map((step, i) => (
              <li key={i} className="inv-border relative border-l pb-5 pl-5 last:pb-0">
                <span className="inv-accent absolute -left-1.5 top-0 text-xs">✦</span>
                <p className="inv-accent text-xs">{step.time.replace(":", "H")}</p>
                <p className="mt-1 font-display text-sm">{step.label}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
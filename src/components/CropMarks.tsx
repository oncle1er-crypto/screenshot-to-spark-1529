/** Traits de coupe placés hors de la carte, à chaque coin. */
export function CropMarks() {
  const l = "absolute bg-foreground";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {[["-left-[6mm] top-0 h-px w-[4mm]"], ["left-0 -top-[6mm] w-px h-[4mm]"], ["-right-[6mm] top-0 h-px w-[4mm]"], ["right-0 -top-[6mm] w-px h-[4mm]"],
        ["-left-[6mm] bottom-0 h-px w-[4mm]"], ["left-0 -bottom-[6mm] w-px h-[4mm]"], ["-right-[6mm] bottom-0 h-px w-[4mm]"], ["right-0 -bottom-[6mm] w-px h-[4mm]"]]
        .map(([c]) => <span key={c} className={`${l} ${c}`} />)}
    </div>
  );
}

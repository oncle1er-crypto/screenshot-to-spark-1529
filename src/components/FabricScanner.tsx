import { useState } from "react";
import { dominantColors } from "@/lib/fabric";
import { personalAmbiance, type Ambiance } from "@/lib/ambiance";
import { FabricCamera } from "@/components/FabricCamera";

/** « Mon pagne » : photo du tissu → couleurs extraites localement + doublure d'enveloppe. */
export function FabricScanner({ fabric, base, upload, onAmbiance, onFabric }: {
  fabric: string | undefined; base: Ambiance | undefined;
  upload: (data: string) => Promise<string | null>;
  onAmbiance: (a: Ambiance) => void; onFabric: (url: string | undefined) => void;
}) {
  const [colors, setColors] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState<"clair" | "sombre">("clair");
  const [cam, setCam] = useState(false);

  const apply = (c = colors, md = mode) => {
    if (c.length < 2) return;
    const a = personalAmbiance(c[0]!, c[1]!, md, base);
    if (a) onAmbiance({ ...a, name: "Mon pagne" });
  };

  const send = async (data: string) => {
    setStatus("Envoi du motif…");
    const url = await upload(data);
    if (url) { onFabric(url); setStatus("Couleurs et motif appliqués ✓"); }
    else setStatus("Couleurs appliquées ; le motif n'a pas pu être envoyé.");
  };

  const read = async (f: File | undefined) => {
    if (!f) return;
    setStatus("Lecture du pagne…");
    try {
      const bmp = await createImageBitmap(f);
      const s = document.createElement("canvas"); s.width = 64; s.height = 64;
      const sx = s.getContext("2d")!; sx.drawImage(bmp, 0, 0, 64, 64);
      const c = dominantColors(sx.getImageData(0, 0, 64, 64).data, 3);
      setColors(c); apply(c);
      const r = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
      const big = document.createElement("canvas");
      big.width = Math.round(bmp.width * r); big.height = Math.round(bmp.height * r);
      big.getContext("2d")!.drawImage(bmp, 0, 0, big.width, big.height);
      await send(big.toDataURL("image/jpeg", 0.82).split(",")[1]!);
    } catch { setStatus("Cette photo n'a pas pu être lue."); }
  };

  return (
    <section className="space-y-3 rounded-md border p-5">
      <h2 className="text-xl">🧵 Mon pagne</h2>
      <p className="text-xs text-muted-foreground">Visez votre pagne de dot avec la caméra (ou importez une photo). Ses couleurs habillent le modèle et son motif tapisse l'intérieur de l'enveloppe.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setCam(true)} className="rounded-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">📷 Scanner avec la caméra</button>
        <label className="inline-flex cursor-pointer items-center rounded-md border px-4 py-2.5 text-sm hover:border-primary">
          {fabric ? "Changer de pagne" : "Importer la photo de mon pagne"}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
        </label>
      </div>
      {cam && <FabricCamera onClose={() => setCam(false)} onCapture={(c, data) => { setCam(false); setColors(c); apply(c); void send(data); }} />}
      {status && <p className="text-xs" role="status">{status}</p>}
      {(colors.length > 0 || fabric) && (
        <div className="flex flex-wrap items-center gap-3">
          {fabric && <span className="h-14 w-14 rounded border bg-cover bg-center" style={{ backgroundImage: `url("${fabric}")` }} aria-label="Motif du pagne" />}
          {colors.map((c, i) => (
            <label key={i} className="flex flex-col items-center gap-1 text-[0.65rem]">
              <input type="color" value={c} aria-label={`Couleur ${i + 1} du pagne`} className="h-10 w-12 cursor-pointer rounded border"
                onChange={(e) => { const n = [...colors]; n[i] = e.target.value; setColors(n); apply(n); }} />
              {i === 0 ? "Principale" : i === 1 ? "Secondaire" : "Autre"}
            </label>
          ))}
          {colors.length > 2 && (
            <button type="button" className="rounded-md border px-3 py-2 text-xs" onClick={() => { const n = [colors[0]!, colors[2]!, colors[1]!]; setColors(n); apply(n); }}>Inverser les teintes</button>
          )}
          {colors.length > 1 && (["clair", "sombre"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setMode(m); apply(colors, m); }}
              className={`rounded-full border px-3 py-2 text-xs ${mode === m ? "bg-primary text-primary-foreground" : ""}`}>Fond {m}</button>
          ))}
          {fabric && <button type="button" className="text-xs underline" onClick={() => onFabric(undefined)}>Retirer le motif</button>}
        </div>
      )}
    </section>
  );
}

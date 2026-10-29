import { createServerFn } from "@tanstack/react-start";
import { cleanAdvisorInput } from "@/lib/music-advice";
import { cleanAmbiance, DISPLAY_FONTS, SCRIPT_FONTS, type Ambiance } from "@/lib/ambiance";

type Result = { ambiance: Ambiance } | { error: string };

const hex = { type: "string", description: "Couleur hexadécimale #rrggbb" };
const schema = {
  type: "object",
  additionalProperties: false,
  required: ["name", "why", "bg", "fg", "accent", "env", "display", "script", "musicStyle", "searchTerms"],
  properties: {
    name: { type: "string" },
    why: { type: "string" },
    bg: hex, fg: hex, accent: hex, env: hex,
    display: { type: "string", enum: Object.keys(DISPLAY_FONTS) },
    script: { type: "string", enum: Object.keys(SCRIPT_FONTS) },
    musicStyle: { type: "string" },
    searchTerms: { type: "array", items: { type: "string" } },
  },
};

export const generateAmbiance = createServerFn({ method: "POST" })
  .inputValidator((d: { eventType: string; mood: string; theme: string }) => d)
  .handler(async ({ data }): Promise<Result> => {
    const input = cleanAdvisorInput(data);
    if (!input) return { error: "Indiquez le type d'événement et l'ambiance souhaitée." };
    const theme = typeof data.theme === "string" ? data.theme.slice(0, 40) : "";
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { error: "Le générateur d'ambiances n'est pas configuré." };

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions:
          "Tu es directeur artistique d'invitations numériques premium en Côte d'Ivoire. Propose une ambiance cohérente en français : 'name' (2-4 mots), 'why' (une phrase), une palette (bg fond, fg texte très lisible sur bg, accent, env couleur d'enveloppe/ornement) en #rrggbb, une police de titre 'display' et une police manuscrite 'script' parmi les valeurs permises, 'musicStyle' (style instrumental court) et 3 'searchTerms' YouTube incluant 'instrumental' et 'no copyright'.",
        input: `Événement : ${input.eventType}\nAmbiance souhaitée : ${input.mood}\nModèle de base : ${theme}`,
        text: { format: { type: "json_schema", name: "ambiance", strict: true, schema } },
      }),
    });

    if (!res.ok || !res.body) {
      console.error("ambiance", res.status, await res.text().catch(() => ""));
      if (res.status === 429) return { error: "Trop de demandes, réessayez dans un instant." };
      if (res.status === 402) return { error: "Crédits IA épuisés pour le moment." };
      return { error: "Le générateur est momentanément indisponible." };
    }

    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "", text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(line.slice(5).trim());
          if (ev.type === "response.output_text.delta") text += ev.delta;
        } catch { /* partial frame */ }
      }
    }
    try {
      const a = cleanAmbiance(JSON.parse(text));
      return a ? { ambiance: a } : { error: "Ambiance inutilisable, réessayez." };
    } catch {
      return { error: "Réponse inattendue, réessayez." };
    }
  });

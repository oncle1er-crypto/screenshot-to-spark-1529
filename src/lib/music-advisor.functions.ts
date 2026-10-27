import { createServerFn } from "@tanstack/react-start";
import { cleanAdvisorInput, type MusicAdvice } from "@/lib/music-advice";

type Result = { advice: MusicAdvice } | { error: string };

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["style", "why", "examples", "searchTerms"],
  properties: {
    style: { type: "string" },
    why: { type: "string" },
    examples: { type: "array", items: { type: "string" } },
    searchTerms: { type: "array", items: { type: "string" } },
  },
};

export const recommendMusic = createServerFn({ method: "POST" })
  .inputValidator((d: { eventType: string; mood: string }) => d)
  .handler(async ({ data }): Promise<Result> => {
    const input = cleanAdvisorInput(data);
    if (!input) return { error: "Indiquez le type d'événement et l'ambiance souhaitée." };
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { error: "Le conseiller musical n'est pas configuré." };

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions:
          "Tu es directeur musical pour des événements premium en Côte d'Ivoire. Recommande un style musical d'ambiance instrumental pour une invitation numérique. Réponds en français. 'why' : une ou deux phrases. 'examples' : 3 types de morceaux ou d'œuvres libres de droits (classique, traditionnel) adaptés. 'searchTerms' : 3 requêtes YouTube précises incluant 'instrumental' et, si utile, 'no copyright' ou 'Audio Library'.",
        input: `Événement : ${input.eventType}\nAmbiance souhaitée : ${input.mood}`,
        text: { format: { type: "json_schema", name: "music_advice", strict: true, schema } },
      }),
    });

    if (!res.ok || !res.body) {
      console.error("music advisor", res.status, await res.text().catch(() => ""));
      if (res.status === 429) return { error: "Trop de demandes, réessayez dans un instant." };
      if (res.status === 402) return { error: "Crédits IA épuisés pour le moment." };
      return { error: "Le conseiller est momentanément indisponible." };
    }

    // Consume SSE stream, accumulate output text.
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    let text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload);
          if (ev.type === "response.output_text.delta") text += ev.delta;
        } catch {
          /* partial frame */
        }
      }
    }

    try {
      const a = JSON.parse(text) as MusicAdvice;
      return {
        advice: {
          style: String(a.style),
          why: String(a.why),
          examples: (a.examples ?? []).slice(0, 5).map(String),
          searchTerms: (a.searchTerms ?? []).slice(0, 4).map(String),
        },
      };
    } catch {
      return { error: "Réponse inattendue du conseiller, réessayez." };
    }
  });

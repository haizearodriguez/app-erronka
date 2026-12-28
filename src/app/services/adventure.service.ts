import { Injectable } from "@angular/core";
import PLAZAS from "../../assets/adventures/centros-civicos/banco.json";
import AIRE from "../../assets/adventures/calidad-aire/banco.json";
import TRAFICO from "../../assets/adventures/trafico-gi40/banco.json";
import JUVENTUD from "../../assets/adventures/juventud/banco.json";
import { Bank, Question } from "../models/adventure.model";
@Injectable({ providedIn: "root" })
export class AdventureService {
  banks = Object.fromEntries(
    ([PLAZAS, AIRE, TRAFICO, JUVENTUD] as unknown as Bank[]).map((b) => [
      b.aventura,
      b,
    ]),
  ) as Record<string, Bank>;
  ids = Object.keys(this.banks);
  titles: Record<string, [string, string]> = {
    plazas: ["El misterio de las plazas", "Plazen misterioa"],
    aire: ["El aire bajo la lupa", "Airea lupapean"],
    trafico: ["El enigma de la GI-40", "GI-40ko enigma"],
    juventud: ["El mapa del ocio juvenil", "Gazteen aisialdiaren mapa"],
  };
  subtitles: Record<string, string> = {
    plazas: "¿Por qué quedan plazas libres?",
    aire: "¿Cómo cambia el aire que respiramos?",
    trafico: "¿Cuándo circulan más vehículos?",
    juventud: "¿Cómo usamos nuestro tiempo libre?",
  };
  sources: Record<string, [string, string]> = {
    plazas: [
      "Ayuntamiento de Vitoria-Gasteiz",
      "https://opendata.euskadi.eus/catalogo/contenidos/ds_localizaciones/aabp107kaaaaaac4maaa/es_def/index.shtml",
    ],
    aire: [
      "Gobierno Vasco",
      "https://opendata.euskadi.eus/catalogo/-/calidad-aire-en-euskadi-2026/",
    ],
    trafico: [
      "Diputación Foral de Gipuzkoa",
      "https://opendata.euskadi.eus/catalogo/-/datos-trafico-semanales-velocidad-2026/",
    ],
    juventud: [
      "Observatorio Vasco de la Juventud",
      "https://opendata.euskadi.eus/catalogo/-/indicadores-del-observatorio-vasco-de-la-juventud/",
    ],
  };
  title(id: string, l: "es" | "eu") {
    return this.titles[id]?.[l === "es" ? 0 : 1] || id;
  }
  private recent(id: string, g: number): Set<string> {
    try {
      const h = JSON.parse(
        localStorage.getItem("erronka-progress-history-v1") || "[]",
      ) as { id: string; grade: number; ids: string[] }[];
      return new Set(
        h
          .filter((s) => s.id === id && s.grade === g)
          .slice(-3)
          .flatMap((s) => s.ids),
      );
    } catch {
      return new Set();
    }
  }
  pick(id: string, g: number): Question[] {
    const c = this.banks[id]?.cursos[String(g)];
    if (!c) return [];
    const rules = c.reglas_partida;
    const decision = c.investigacion.find(
      (q) => q.id === rules.decision_ciudadana,
    );
    if (!decision) return [];
    const recent = this.recent(id, g),
      used = new Set<string>(),
      counts: Record<string, number> = {};
    const take = (pool: Question[], n: number): Question[] => {
      const available = pool
        .filter((q) => !used.has(q.id))
        .map((q) => ({ q, random: Math.random() }));
      const chosen: Question[] = [];
      while (chosen.length < n && available.length) {
        available.sort((a, b) => {
          const ca =
            (recent.has(a.q.id) ? 100 : 0) + (counts[a.q.competencia] || 0) * 5;
          const cb =
            (recent.has(b.q.id) ? 100 : 0) + (counts[b.q.competencia] || 0) * 5;
          return ca - cb || a.random - b.random;
        });
        const q = available.shift()!.q;
        used.add(q.id);
        counts[q.competencia] = (counts[q.competencia] || 0) + 1;
        chosen.push(q);
      }
      return chosen;
    };
    const diag = take(c.diagnostico, rules.diagnostico);
    for (const k of Object.keys(counts)) delete counts[k];
    used.add(decision.id);
    counts[decision.competencia] = 1;
    const research = take(
      c.investigacion.filter((q) => q.id !== decision.id),
      rules.investigacion - 1,
    );
    for (const k of Object.keys(counts)) delete counts[k];
    const transfer = take(c.transferencia, rules.transferencia);
    const result = [...diag, ...research, decision, ...transfer];
    return result.length === 12 ? result : [];
  }
  byIds(id: string, g: number, ids: string[]): Question[] {
    const c = this.banks[id]?.cursos[String(g)];
    if (!c) return [];
    const all = [...c.diagnostico, ...c.investigacion, ...c.transferencia];
    return ids
      .map((x) => all.find((q) => q.id === x))
      .filter((q): q is Question => !!q);
  }
  evidence(id: string, caseId: string): string[][] {
    const value = this.banks[id]?.casos[caseId];
    const rows: string[][] = [];
    const walk = (v: unknown, label: string, depth: number) => {
      if (rows.length >= 24 || depth > 5 || v === null || v === undefined)
        return;
      if (
        typeof v === "string" &&
        (!v.trim() || v === "SIN_VERIFICAR" || /^https?:\/\//.test(v))
      )
        return;
      if (Array.isArray(v)) {
        v.forEach((x, i) =>
          walk(x, label ? `${label} · ${i + 1}` : `${i + 1}`, depth + 1),
        );
        return;
      }
      if (typeof v === "object") {
        for (const [k, x] of Object.entries(v)) {
          if (
            [
              "fuente",
              "url",
              "enlace",
              "schema",
              "id",
              "caso_id",
              "pregunta",
              "respuesta",
              "solucion",
              "resultado",
              "explicacion",
              "calculo",
            ].includes(k.toLowerCase())
          )
            continue;
          walk(
            x,
            label ? `${label} · ${k.replace(/_/g, " ")}` : k.replace(/_/g, " "),
            depth + 1,
          );
        }
        return;
      }
      rows.push([
        label,
        typeof v === "number" ? v.toLocaleString("es-ES") : String(v),
      ]);
    };
    walk(value, "", 0);
    return rows;
  }
}

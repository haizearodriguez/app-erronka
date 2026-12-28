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
      "Gobierno Vasco",
      "https://opendata.euskadi.eus/catalogo/-/datos-trafico-semanales-velocidad-2026/",
    ],
    juventud: [
      "Observatorio Vasco de la Juventud",
      "https://opendata.euskadi.eus/catalogo/-/indicadores-del-observatorio-vasco-de-la-juventud/",
    ],
  };
  /** Partida nueva: cuotas de reglas_partida, competencias equilibradas y decisión en el 6.º reto. */
  pick(id: string, g: number): Question[] {
    const c = this.banks[id]?.cursos[g];
    if (!c) return [];
    const rules = c.reglas_partida;
    const decision = c.investigacion.find(
      (q) => q.id === rules.decision_ciudadana,
    );
    const used = new Set<string>();
    const count: Record<string, number> = {};
    const text = (q: Question) => q.pregunta.es + q.opciones.es[q.respuesta];
    const take = (pool: Question[], n: number) => {
      const rest = pool
        .map((q) => ({ q, r: Math.random() }))
        .sort((x, y) => x.r - y.r)
        .map((x) => x.q);
      const out: Question[] = [];
      while (out.length < n && rest.length) {
        // Primero la competencia menos usada; entre iguales, sin repetir enunciado.
        const cost = (q: Question) =>
          (count[q.competencia] || 0) * 2 + (used.has(text(q)) ? 1 : 0);
        rest.sort((x, y) => cost(x) - cost(y));
        const q = rest.shift()!;
        count[q.competencia] = (count[q.competencia] || 0) + 1;
        used.add(text(q));
        out.push(q);
      }
      return out;
    };
    const diag = take(c.diagnostico, rules.diagnostico);
    Object.keys(count).forEach((k) => delete count[k]);
    if (decision) count[decision.competencia] = 1;
    const inv = take(
      c.investigacion.filter((q) => q !== decision),
      rules.investigacion - (decision ? 1 : 0),
    );
    if (decision) inv.push(decision);
    Object.keys(count).forEach((k) => delete count[k]);
    return [...diag, ...inv, ...take(c.transferencia, rules.transferencia)];
  }
  /** Recupera una partida guardada por sus identificadores, en el mismo orden. */
  byIds(id: string, g: number, ids: string[]): Question[] {
    const c = this.banks[id]?.cursos[g];
    if (!c) return [];
    const all = [...c.diagnostico, ...c.investigacion, ...c.transferencia];
    return ids
      .map((x) => all.find((q) => q.id === x))
      .filter((q): q is Question => !!q);
  }
  /** Convierte la ficha de un caso en filas [etiqueta, valor]. */
  evidence(id: string, caseId: string): string[][] {
    const rows: string[][] = [];
    const walk = (v: unknown, label: string) => {
      if (Array.isArray(v) && typeof v[0] !== "object")
        rows.push([label, v.join(", ")]);
      else if (v && typeof v === "object")
        for (const [k, x] of Object.entries(v)) {
          if (
            k === "fuente" ||
            (k === "fecha" && label) ||
            (k === "anio" && label === "datos")
          )
            continue;
          const name = Array.isArray(v)
            ? (x as { fecha?: string }).fecha || k
            : k.replace(/_/g, " ");
          walk(
            x,
            label &&
              label !== "datos" &&
              label !== "mediciones" &&
              label !== "valores"
              ? label + " · " + name
              : name,
          );
        }
      else
        rows.push([
          label,
          v === "SIN_VERIFICAR"
            ? "sin verificar"
            : typeof v === "number"
              ? v.toLocaleString("es-ES")
              : String(v),
        ]);
    };
    walk(this.banks[id]?.casos[caseId] || {}, "");
    return rows;
  }
  title(id: string, l: "es" | "eu") {
    return this.titles[id]?.[l === "es" ? 0 : 1] || id;
  }
}

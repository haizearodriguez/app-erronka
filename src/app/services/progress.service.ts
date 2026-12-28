import { Injectable, signal } from "@angular/core";
import { Save } from "../models/adventure.model";
import { AdventureService } from "./adventure.service";
@Injectable({ providedIn: "root" })
export class ProgressService {
  saved = signal<Record<string, Save>>({});
  constructor(private data: AdventureService) {
    try {
      const raw = JSON.parse(
        localStorage.getItem("erronka-progress-v2") || "{}",
      );
      const valid: Record<string, Save> = {};
      for (const [key, v] of Object.entries(raw || {})) {
        const s = v as Save;
        const qs = Array.isArray(s?.ids) ? this.data.byIds(s.id, s.grade, s.ids) : [];
        if (
          key === s?.id + "-" + s?.grade &&
          qs.length === 12 &&
          Array.isArray(s.answers) &&
          s.answers.length <= 12 &&
          s.answers.every(
            (a, i) =>
              Number.isInteger(a) && a >= 0 && a < qs[i].opciones.es.length,
          )
        )
          valid[key] = s;
      }
      this.saved.set(valid);
    } catch {}
  }
  get(id: string, g: number) {
    return this.saved()[id + "-" + g];
  }
  save(id: string, g: number, ids: string[], answers: number[]) {
    this.saved.update((x) => ({
      ...x,
      [id + "-" + g]: {
        id,
        grade: g,
        ids: [...ids],
        answers: [...answers],
        updated: new Date().toISOString(),
      },
    }));
    this.persist();
  }
  clear(id: string, g: number) {
    this.saved.update((x) => {
      const y = { ...x };
      delete y[id + "-" + g];
      return y;
    });
    this.persist();
  }
  entries() {
    return Object.values(this.saved());
  }
  score(s: Save, a: number, b: number) {
    const qs = this.data.byIds(s.id, s.grade, s.ids);
    return s.answers
      .slice(a, b)
      .filter(
        (v, i) => v === qs[a + i].respuesta,
      ).length;
  }
  private persist() {
    try {
      localStorage.setItem("erronka-progress-v2", JSON.stringify(this.saved()));
    } catch {}
  }
}

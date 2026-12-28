import { Injectable, signal } from "@angular/core";
import { Save } from "../models/adventure.model";
import { AdventureService } from "./adventure.service";
@Injectable({ providedIn: "root" })
export class ProgressService {
  saved = signal<Record<string, Save>>({});
  private readonly KEY = "erronka-progress-v2";
  private readonly HISTORY = "erronka-progress-history-v1";
  private completedRecords = signal<Save[]>([]);
  constructor(private data: AdventureService) {
    try {
      const raw = JSON.parse(localStorage.getItem(this.KEY) || "{}") as Record<
        string,
        Save
      >;
      const valid: Record<string, Save> = {};
      for (const [key, s] of Object.entries(raw || {}))
        if (this.valid(s) && key === s.id + "-" + s.grade) valid[key] = s;
      this.saved.set(valid);
      const history = JSON.parse(
        localStorage.getItem(this.HISTORY) || "[]",
      ) as Save[];
      this.completedRecords.set(
        Array.isArray(history)
          ? history.filter((s) => this.valid(s) && s.answers.length === 12)
          : [],
      );
    } catch {
      /* Storage can be unavailable. */
    }
  }
  private valid(s: Save): boolean {
    if (
      !s ||
      !Array.isArray(s.ids) ||
      s.ids.length !== 12 ||
      !Array.isArray(s.answers) ||
      s.answers.length > 12
    )
      return false;
    const qs = this.data.byIds(s.id, s.grade, s.ids);
    return (
      qs.length === 12 &&
      s.answers.every(
        (a, i) => Number.isInteger(a) && a >= 0 && a < qs[i].opciones.es.length,
      )
    );
  }
  get(id: string, g: number): Save | undefined {
    return this.saved()[id + "-" + g];
  }
  history(id?: string, g?: number): Save[] {
    return this.completedRecords().filter(
      (s) =>
        (id === undefined || s.id === id) && (g === undefined || s.grade === g),
    );
  }
  save(id: string, g: number, ids: string[], answers: number[]): void {
    const key = id + "-" + g;
    const previous = this.get(id, g);
    const record: Save = {
      id,
      grade: g,
      ids: [...ids],
      answers: [...answers],
      updated: new Date().toISOString(),
    };
    if (!this.valid(record)) return;
    this.saved.update((all) => ({ ...all, [key]: record }));
    if (answers.length === 12 && (!previous || previous.answers.length < 12)) {
      this.completedRecords.update((all) => [...all, record]);
    }
    this.persist();
  }
  clear(id: string, g: number): void {
    this.saved.update((all) => {
      const copy = { ...all };
      delete copy[id + "-" + g];
      return copy;
    });
    this.persist();
  }
  entries(): Save[] {
    return Object.values(this.saved());
  }
  score(s: Save, a: number, b: number): number {
    const qs = this.data.byIds(s.id, s.grade, s.ids);
    return s.answers
      .slice(a, b)
      .filter((v, i) => qs[a + i] && v === qs[a + i].respuesta).length;
  }
  private persist(): void {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(this.saved()));
      localStorage.setItem(
        this.HISTORY,
        JSON.stringify(this.completedRecords()),
      );
    } catch {}
  }
}

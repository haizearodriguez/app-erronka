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
      const raw = JSON.parse(
        localStorage.getItem(this.KEY) || "{}",
      ) as Record<string, Save>;

      const valid: Record<string, Save> = {};
      for (const [key, save] of Object.entries(raw || {})) {
        if (this.valid(save) && key === `${save.id}-${save.grade}`) {
          valid[key] = save;
        }
      }
      this.saved.set(valid);

      const history = JSON.parse(
        localStorage.getItem(this.HISTORY) || "[]",
      ) as Save[];

      this.completedRecords.set(
        Array.isArray(history)
          ? history.filter(
              (save) => this.valid(save) && save.answers.length === 12,
            )
          : [],
      );
    } catch {
      // El almacenamiento local puede estar dañado o no disponible.
      this.saved.set({});
      this.completedRecords.set([]);
    }
  }

  private valid(save: Save): boolean {
    if (
      !save ||
      typeof save.id !== "string" ||
      !save.id ||
      !Number.isInteger(save.grade) ||
      !this.data.banks[save.id]?.cursos[String(save.grade)] ||
      !Array.isArray(save.ids) ||
      save.ids.length !== 12 ||
      !save.ids.every((id) => typeof id === "string" && id.length > 0) ||
      new Set(save.ids).size !== save.ids.length ||
      !Array.isArray(save.answers) ||
      save.answers.length > 12 ||
      !save.answers.every(Number.isInteger) ||
      typeof save.updated !== "string" ||
      Number.isNaN(Date.parse(save.updated))
    ) {
      return false;
    }

    const questions = this.data.byIds(save.id, save.grade, save.ids);
    if (questions.length !== 12) return false;

    return save.answers.every(
      (answer, index) =>
        answer >= 0 && answer < questions[index].opciones.es.length,
    );
  }

  get(id: string, grade: number): Save | undefined {
    return this.saved()[`${id}-${grade}`];
  }

  save(id: string, grade: number, ids: string[], answers: number[]): void {
    const key = `${id}-${grade}`;
    const previous = this.get(id, grade);
    const record: Save = {
      id,
      grade,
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

  /** Reinicia el intento actual y conserva el historial para evitar repeticiones recientes. */
  resetAttempt(id: string, grade: number): void {
    this.saved.update((all) => {
      const copy = { ...all };
      delete copy[`${id}-${grade}`];
      return copy;
    });

    this.persist();
  }

  /** Elimina tanto el intento actual como el historial de la aventura y curso. */
  deleteProgress(id: string, grade: number): void {
    this.saved.update((all) => {
      const copy = { ...all };
      delete copy[`${id}-${grade}`];
      return copy;
    });

    this.completedRecords.update((all) =>
      all.filter((record) => !(record.id === id && record.grade === grade)),
    );

    this.persist();
  }

  score(save: Save, start: number, end: number): number {
    const questions = this.data.byIds(save.id, save.grade, save.ids);
    return save.answers
      .slice(start, end)
      .filter(
        (answer, index) =>
          questions[start + index] &&
          answer === questions[start + index].respuesta,
      ).length;
  }

  private persist(): void {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(this.saved()));
      localStorage.setItem(
        this.HISTORY,
        JSON.stringify(this.completedRecords()),
      );
    } catch {
      // La aplicación puede seguir funcionando aunque el almacenamiento falle.
    }
  }
}

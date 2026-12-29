
import { Component, EventEmitter, Output, inject } from "@angular/core";
import { NgFor, NgIf } from "@angular/common";
import { AdventureService } from "../services/adventure.service";
import { ProgressService } from "../services/progress.service";
import { PreferencesService } from "../services/preferences.service";
import { Save } from "../models/adventure.model";
import { CourseSelectorComponent } from "../components/course-selector.component";

type Area = "lectura" | "matematicas" | "ciencias";

interface AreaMetric {
  key: Area;
  name: string;
  description: string;
  correct: number;
  answered: number;
  percent: number | null;
}

@Component({
  selector: "app-progress",
  standalone: true,
  imports: [NgFor, NgIf, CourseSelectorComponent],
  template: `
    <section class="learning-progress">

      <!-- SELECTOR DE CURSO COMPARTIDO CON INICIO -->
      <div class="progress-course-selector">
        <app-course-selector></app-course-selector>
      </div>

      <!-- VISTA GENERAL -->
      <ng-container *ngIf="!selected; else adventureDetail">

        <header class="learning-progress-head">
          <div>
            <p class="eyebrow">TU APRENDIZAJE</p>
            <h1>Mi progreso</h1>
            <p>
              Descubre cómo evolucionan tus competencias mientras investigas
              con datos reales.
            </p>
          </div>

          <aside class="learning-journey">
            <strong>Tu recorrido</strong>

            <span>
              {{ completed() }} de {{ data.ids.length }}
              aventuras completadas
            </span>

            <span>
              {{ totalAnswered() }} preguntas respondidas ·
              {{ prefs.grade() }}.º ESO
            </span>

            <div class="learning-meter">
              <span [style.width.%]="completionPercent()"></span>
            </div>

            <b>{{ completionPercent() }} % completado</b>
          </aside>
        </header>

        <!-- COMPETENCIAS GENERALES -->
        <section
          class="learning-section"
          aria-labelledby="global-competences"
        >
          <div class="learning-section-heading">
            <h2 id="global-competences">Mis competencias</h2>
            <p>
              Resultados acumulados de todas tus aventuras de este curso.
            </p>
          </div>

          <div class="global-competence-grid">

            <article
              *ngFor="let metric of globalMetrics()"
              class="global-competence-card"
            >
              <div class="competence-info">
                <h3>{{ metric.name }}</h3>
                <p>{{ metric.description }}</p>
              </div>

              <strong class="global-percent">
                {{
                  metric.percent === null
                    ? "Pendiente"
                    : metric.percent + " %"
                }}
              </strong>

              <div
                class="learning-meter"
                *ngIf="metric.percent !== null"
              >
                <span [style.width.%]="metric.percent"></span>
              </div>
            </article>

          </div>
        </section>

        <!-- MIS AVENTURAS -->
        <section
          class="learning-section"
          aria-labelledby="my-adventures"
        >
          <div class="learning-section-heading">
            <h2 id="my-adventures">Mis aventuras</h2>
            <p>Consulta el resultado de cada investigación.</p>
          </div>

          <div class="learning-adventures">

            <button
              *ngFor="let id of data.ids"
              type="button"
              class="learning-adventure-card"
              (click)="selected = id"
            >
              <span class="learning-adventure-copy">

                <strong>
                  {{ data.title(id, prefs.lang()) }}
                </strong>

                <small>
                  {{ status(id) }} · {{ answered(id) }}/12 preguntas
                </small>

                <span class="learning-meter">
                  <span
                    [style.width.%]="(answered(id) * 100) / 12"
                  ></span>
                </span>

              </span>

              <span class="learning-adventure-arrow">
                Ver resultados →
              </span>
            </button>

          </div>
        </section>

      </ng-container>

      <!-- DETALLE DE AVENTURA -->
      <ng-template #adventureDetail>

        <button
          type="button"
          class="learning-back"
          (click)="selected = null"
        >
          ← Volver a Mi Progreso
        </button>

        <header class="learning-detail-head">
          <div>
            <p class="eyebrow">
              {{ prefs.grade() }}.º ESO · {{ status(selected!) }}
            </p>

            <h1>{{ data.title(selected!, prefs.lang()) }}</h1>

            <p>
              {{ answered(selected!) }}/12 preguntas respondidas
            </p>
          </div>
        </header>

        <ng-container *ngIf="record(selected!) as saved; else noProgress">

          <!-- RESULTADOS POR FASES -->
          <section class="learning-section">

            <h2>Resultados por fases</h2>

            <div class="learning-phase-grid">

              <article
                *ngFor="let phase of phases"
                class="learning-phase-card"
              >
                <h3>{{ phase.name }}</h3>

                <strong>
                  {{ phaseCorrect(saved, phase.start, phase.end) }}
                  de
                  {{ phaseAnswered(saved, phase.start, phase.end) }}
                  aciertos
                </strong>

                <div class="learning-meter">
                  <span
                    [style.width.%]="
                      phasePercent(saved, phase.start, phase.end)
                    "
                  ></span>
                </div>

                <small>
                  {{
                    phaseAnswered(saved, phase.start, phase.end)
                      ? phasePercent(saved, phase.start, phase.end) +
                        " % de acierto"
                      : "Sin respuestas"
                  }}
                </small>

              </article>

            </div>
          </section>

          <!-- COMPETENCIAS DE ESTA AVENTURA -->
          <section class="learning-section">

            <h2>Competencias en esta aventura</h2>

            <div class="global-competence-grid">

              <article
                *ngFor="let metric of adventureMetrics(saved)"
                class="global-competence-card"
              >

                <div class="competence-info">
                  <h3>{{ metric.name }}</h3>
                  <p>{{ metric.description }}</p>
                </div>

                <strong class="global-percent">
                  {{
                    metric.percent === null
                      ? "Pendiente"
                      : metric.percent + " %"
                  }}
                </strong>

                <div
                  class="learning-meter"
                  *ngIf="metric.percent !== null"
                >
                  <span
                    [style.width.%]="metric.percent"
                  ></span>
                </div>

                <small *ngIf="metric.percent !== null">
                  {{ metric.correct }} aciertos de
                  {{ metric.answered }} respuestas
                </small>

              </article>

            </div>

          </section>

          <!-- CONTINUAR AVENTURA -->
          <button
            type="button"
            class="learning-continue"
            (click)="resume.emit(saved)"
          >
            {{
              saved.answers.length === 12
                ? "REVISAR AVENTURA"
                : "CONTINUAR AVENTURA"
            }}
          </button>

        </ng-container>

        <ng-template #noProgress>
          <p class="learning-empty">
            Todavía no has comenzado esta aventura.
            Puedes empezar desde Inicio.
          </p>
        </ng-template>

      </ng-template>

    </section>
  `,
})
export class ProgressPage {
  readonly data = inject(AdventureService);
  readonly progress = inject(ProgressService);
  readonly prefs = inject(PreferencesService);

  @Output() resume = new EventEmitter<Save>();

  selected: string | null = null;

  readonly phases = [
    { name: "Diagnóstico", start: 0, end: 3 },
    { name: "Investigación", start: 3, end: 9 },
    { name: "Transferencia", start: 9, end: 12 },
  ];

  readonly areas: {
    key: Area;
    name: string;
    description: string;
  }[] = [
    {
      key: "lectura",
      name: "Lectura",
      description:
        "Comprender e interpretar textos, tablas y gráficos.",
    },
    {
      key: "matematicas",
      name: "Matemáticas",
      description:
        "Analizar cantidades, relaciones y cálculos.",
    },
    {
      key: "ciencias",
      name: "Ciencias",
      description:
        "Investigar, contrastar evidencias y justificar conclusiones.",
    },
  ];

  record(id: string): Save | undefined {
    return this.progress.get(id, this.prefs.grade());
  }

  answered(id: string): number {
    return this.record(id)?.answers.length || 0;
  }

  status(id: string): string {
    const n = this.answered(id);

    return n === 12
      ? "Completada"
      : n > 0
        ? "En progreso"
        : "Sin empezar";
  }

  completed(): number {
    return this.data.ids.filter(
      (id) => this.answered(id) === 12
    ).length;
  }

  totalAnswered(): number {
    return this.data.ids.reduce(
      (sum, id) => sum + this.answered(id),
      0
    );
  }

  completionPercent(): number {
    return this.data.ids.length
      ? Math.round(
          (this.completed() * 100) / this.data.ids.length
        )
      : 0;
  }

  phaseAnswered(
    s: Save,
    start: number,
    end: number
  ): number {
    return Math.max(
      0,
      Math.min(s.answers.length, end) - start
    );
  }

  phaseCorrect(
    s: Save,
    start: number,
    end: number
  ): number {
    const n = this.phaseAnswered(s, start, end);

    return n
      ? this.progress.score(s, start, start + n)
      : 0;
  }

  phasePercent(
    s: Save,
    start: number,
    end: number
  ): number {
    const n = this.phaseAnswered(s, start, end);

    return n
      ? Math.round(
          (this.phaseCorrect(s, start, end) * 100) / n
        )
      : 0;
  }

  private areaFor(label: string): Area | null {
    const normalized = (label || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (
      [
        "lectura",
        "lectora",
        "comprension lectora",
        "competencia lectora",
      ].includes(normalized)
    ) {
      return "lectura";
    }

    if (
      [
        "matematicas",
        "matematica",
        "competencia matematica",
        "razonamiento matematico",
      ].includes(normalized)
    ) {
      return "matematicas";
    }

    if (
      [
        "ciencias",
        "cientifica",
        "competencia cientifica",
        "razonamiento cientifico",
      ].includes(normalized)
    ) {
      return "ciencias";
    }

    return null;
  }

  private calculate(records: Save[]): AreaMetric[] {
    const counts: Record<
      Area,
      { correct: number; answered: number }
    > = {
      lectura: { correct: 0, answered: 0 },
      matematicas: { correct: 0, answered: 0 },
      ciencias: { correct: 0, answered: 0 },
    };

    for (const s of records) {
      const qs = this.data.byIds(
        s.id,
        s.grade,
        s.ids
      );

      s.answers.forEach((a, i) => {
        const q = qs[i];

        if (!q) return;

        const area = this.areaFor(q.competencia);

        if (!area) return;

        counts[area].answered++;

        if (a === q.respuesta) {
          counts[area].correct++;
        }
      });
    }

    return this.areas.map((a) => ({
      key: a.key,
      name: a.name,
      description: a.description,
      correct: counts[a.key].correct,
      answered: counts[a.key].answered,
      percent: counts[a.key].answered
        ? Math.round(
            (counts[a.key].correct * 100) /
              counts[a.key].answered
          )
        : null,
    }));
  }

  globalMetrics(): AreaMetric[] {
    return this.calculate(
      this.data.ids
        .map((id) => this.record(id))
        .filter((s): s is Save => !!s)
    );
  }

  adventureMetrics(s: Save): AreaMetric[] {
    return this.calculate([s]);
  }
}

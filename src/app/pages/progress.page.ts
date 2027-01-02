
import { Component, EventEmitter, Output, ViewChild, ElementRef, inject } from "@angular/core";
import { NgFor, NgIf } from "@angular/common";
import { AdventureService } from "../services/adventure.service";
import { ProgressService } from "../services/progress.service";
import { PreferencesService } from "../services/preferences.service";
import { Save } from "../models/adventure.model";
import { CourseSelectorComponent } from "../components/course-selector.component";
import { I18nService } from "../services/i18n.service";
import { AiChallengeService, AIChallenge } from "../services/ai-challenge.service";

type Area = "lectura" | "matematicas" | "ciencias";

interface AIContextBlock {
  text?: string;
  headers?: string[];
  rows?: string[][];
}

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

      <!-- VISTA GENERAL -->
      <ng-container *ngIf="!selected; else adventureDetail">

        <!-- SELECTOR DE CURSO: solo aparece en la vista general -->
        <div class="progress-course-selector">
          <app-course-selector></app-course-selector>
        </div>

        <header class="learning-progress-head">
          <div>
            <p class="eyebrow">{{ i18n.t('yourLearning') }}</p>
            <h1>{{ i18n.t('myProgress') }}</h1>
            <p>
              {{ i18n.t('progressIntro') }}
            </p>
          </div>

          <aside class="learning-journey">
            <strong>{{ i18n.t('yourJourney') }}</strong>

            <span>
              {{ completed() }} de {{ data.ids.length }}
              {{ i18n.t('adventuresCompleted') }}
            </span>

            <span>
              {{ totalAnswered() }} {{ i18n.t('questionsAnswered') }} ·
              {{ prefs.grade() }} {{ i18n.t('educationLevel') }}
            </span>

            <div class="learning-meter">
              <span [style.width.%]="completionPercent()"></span>
            </div>

            <b>{{ completionPercent() }} % {{ i18n.t('completed') }}</b>
          </aside>
        </header>

        <!-- COMPETENCIAS GENERALES -->
        <section
          class="learning-section"
          aria-labelledby="global-competences"
        >
          <div class="learning-section-heading">
            <h2 id="global-competences">{{ i18n.t('myCompetences') }}</h2>
            <p>
              {{ i18n.t('competencesIntro') }}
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
                    ? i18n.t('pending')
                    : metric.percent + " %"
                }}
              </strong>

              <div
                class="learning-meter"
                *ngIf="metric.percent !== null"
              >
                <span [style.width.%]="metric.percent"></span>
              </div>

              <button
                type="button"
                class="learning-continue ai-area-button"
                [disabled]="aiLoading"
                (click)="generateChallenge(metric.key)"
              >
                {{ aiLoading && selectedArea === metric.key
                  ? (i18n.t('aiGeneratingShort'))
                  : (i18n.t('practiceWithAI')) }}
              </button>
            </article>

          </div>
        </section>

        <!-- MIS AVENTURAS -->
        <section
          class="learning-section"
          aria-labelledby="my-adventures"
        >
          <div class="learning-section-heading">
            <h2 id="my-adventures">{{ i18n.t('myAdventures') }}</h2>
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
                  {{ status(id) }} · {{ answered(id) }}/12 {{ i18n.t('questions') }}
                </small>

                <span class="learning-meter">
                  <span
                    [style.width.%]="(answered(id) * 100) / 12"
                  ></span>
                </span>

              </span>

              <span class="learning-adventure-arrow">
                {{ i18n.t('viewResults') }} →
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
          {{ i18n.t('backProgress') }}
        </button>

        <header class="learning-detail-head">
          <div>
            <p class="eyebrow">
              {{ prefs.grade() }} {{ i18n.t('educationLevel') }} · {{ status(selected!) }}
            </p>

            <h1>{{ data.title(selected!, prefs.lang()) }}</h1>

            <p>
              {{ answered(selected!) }}/12 {{ i18n.t('questionsAnswered') }}
            </p>
          </div>
        </header>

        <ng-container *ngIf="record(selected!) as saved; else noProgress">

          <!-- RESULTADOS POR FASES -->
          <section class="learning-section">

            <h2>{{ i18n.t('phaseResults') }}</h2>

            <div class="learning-phase-grid">

              <article
                *ngFor="let phase of phases"
                class="learning-phase-card"
              >
                <h3>{{ phase.name }}</h3>

                <strong>
                  {{ phaseCorrect(saved, phase.start, phase.end) }}
                  {{ i18n.t('answersOf') }}
                  {{ phaseAnswered(saved, phase.start, phase.end) }}
                  {{ i18n.t('correct') }}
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
                        ' % ' + i18n.t('correctRate')
                      : i18n.t('noAnswers')
                  }}
                </small>

              </article>

            </div>
          </section>

          <!-- COMPETENCIAS DE ESTA AVENTURA -->
          <section class="learning-section">

            <h2>{{ i18n.t('competencesAdventure') }}</h2>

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
                      ? i18n.t('pending')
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
                  {{ metric.correct }} {{ i18n.t('correct') }} {{ i18n.t('answersOf') }}
                  {{ metric.answered }} {{ i18n.t('questions') }}
                </small>

              </article>

            </div>

          </section>

          <!-- Continuar -->
          <!-- Acciones de la aventura -->
          <div class="learning-detail-actions">

            <button
              type="button"
              class="learning-delete"
              (click)="openDeleteModal()"
            >
              {{ i18n.t('deleteAdventure') }}
            </button>

            <button
              type="button"
              class="learning-continue"
              (click)="resume.emit(saved)"
            >
              {{
                saved.answers.length === 12
                  ? i18n.t('reviewAdventure')
                  : i18n.t('continueAdventure')
              }}
            </button>

          </div>



        </ng-container>

        <ng-template #noProgress>
          <p class="learning-empty">
            {{ i18n.t('notStarted') }}
          </p>
        </ng-template>

      </ng-template>

    </section>

    <dialog
      #deleteDialog
      class="delete-modal-dialog"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
      (click)="onDeleteDialogClick($event)"
    >
      <section class="delete-modal">
        <h2 id="delete-modal-title">
          {{ i18n.t('deleteAdventureTitle') }}
        </h2>

        <p id="delete-modal-description">
          {{ i18n.t('deleteAdventureMessage') }}
        </p>

        <div class="delete-modal-actions">
          <button
            type="button"
            class="delete-modal-cancel"
            (click)="closeDeleteModal()"
          >
            {{ i18n.t('cancelDelete') }}
          </button>
          <button
            type="button"
            class="delete-modal-confirm"
            (click)="confirmDeleteAdventure()"
          >
            {{ i18n.t('confirmDelete') }}
          </button>
        </div>
      </section>
    </dialog>

    <!-- MODAL DE RETO PERSONALIZADO CON IA -->
        <div
          class="ai-modal-backdrop"
          *ngIf="aiModalOpen"
          role="presentation"
          (click)="closeAIModal()"
          (keydown.escape)="closeAIModal()"
        >
          <section
            class="ai-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-modal-title"
            [attr.aria-busy]="aiLoading"
            (click)="$event.stopPropagation()"
          >
            <header class="ai-modal-header">
              <button
                type="button"
                class="ai-modal-close"
                [attr.aria-label]="i18n.t('close')"
                (click)="closeAIModal()"
              >×</button>
            </header>

            <div class="ai-modal-body">
              <div class="ai-loading" *ngIf="aiLoading" role="status">
                <span class="ai-loading-spinner" aria-hidden="true"></span>
                <strong>{{ i18n.t('aiPreparing') }}</strong>
                <p>{{ i18n.t('aiPreparingDescription') }}</p>
              </div>

              <div class="ai-error-state" *ngIf="aiError" role="alert">
                <p>{{ aiError }}</p>
                <button
                  type="button"
                  class="learning-continue"
                  [disabled]="aiLoading || !selectedArea"
                  (click)="generateChallenge(selectedArea!)"
                >{{ i18n.t('tryAgain') }}</button>
              </div>

              <article class="ai-challenge" *ngIf="aiChallenge as challenge">
                <h3>{{ challenge.title }}</h3>
                <div class="ai-context">
                  <ng-container *ngFor="let block of contextBlocks">
                    <p *ngIf="block.text">{{ block.text }}</p>
                    <div class="ai-context-table-wrap" *ngIf="block.headers && block.rows">
                      <table class="ai-context-table">
                        <thead>
                          <tr><th *ngFor="let heading of block.headers">{{ heading }}</th></tr>
                        </thead>
                        <tbody>
                          <tr *ngFor="let row of block.rows">
                            <td *ngFor="let cell of row">{{ cell }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </ng-container>
                </div>
                <h3>{{ challenge.question }}</h3>

                <div class="ai-options">
                  <button
                    *ngFor="let option of challenge.options; let i = index"
                    type="button"
                    [disabled]="aiSubmitted"
                    [class.selected]="aiSelected === i"
                    [class.correct]="aiSubmitted && i === challenge.answerIndex"
                    [class.incorrect]="aiSubmitted && aiSelected === i && i !== challenge.answerIndex"
                    [attr.aria-pressed]="aiSelected === i"
                    (click)="aiSelected = i"
                  >
                    <span>{{ ['A', 'B', 'C', 'D'][i] }}</span>
                    {{ option }}
                  </button>
                </div>

                <button
                  type="button"
                  class="learning-continue ai-check"
                  [disabled]="aiSelected === null || aiSubmitted"
                  (click)="checkAIAnswer()"
                >
                  {{ i18n.t('checkAnswer') }}
                </button>

                <div class="ai-feedback" *ngIf="aiSubmitted" role="status">
                  <strong>
                    {{ aiSelected === challenge.answerIndex
                      ? (i18n.t('wellDone'))
                      : (i18n.t('reviewExplanation')) }}
                  </strong>
                  <p>{{ challenge.explanation }}</p>
                  <p *ngIf="challenge.hint">
                    <b>{{ i18n.t('remember') }}</b>
                    {{ challenge.hint }}
                  </p>
                </div>
              </article>
            </div>
          </section>
        </div>
  `,
})
export class ProgressPage {
  readonly data = inject(AdventureService);
  readonly progress = inject(ProgressService);
  readonly prefs = inject(PreferencesService);
  readonly i18n = inject(I18nService);

  @Output() resume = new EventEmitter<Save>();

  selected: string | null = null;
  selectedArea: Area | null = null;
  aiLoading = false;
  aiModalOpen = false;
  aiError = "";
  aiChallenge: AIChallenge | null = null;
  aiSelected: number | null = null;
  aiSubmitted = false;
  private readonly ai = inject(AiChallengeService);
  @ViewChild("deleteDialog") private deleteDialog?: ElementRef<HTMLDialogElement>;

  get selectedAreaName(): string {
    return this.areas.find((area) => area.key === this.selectedArea)?.name || "";
  }

  get contextBlocks(): AIContextBlock[] {
    const source = this.aiChallenge?.context || "";
    const lines = source.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const blocks: AIContextBlock[] = [];
    let paragraph: string[] = [];
    let index = 0;

    const flushParagraph = () => {
      if (paragraph.length) {
        blocks.push({ text: paragraph.join(" ") });
        paragraph = [];
      }
    };

    const cells = (line: string) => line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

    while (index < lines.length) {
      const line = lines[index];
      const next = lines[index + 1] || "";
      const isTableHeader = line.includes("|") && /^\s*\|?\s*:?-{3,}.*\|/.test(next);

      if (isTableHeader) {
        flushParagraph();
        const headers = cells(line);
        index += 2; // Saltar encabezado y separador Markdown.
        const rows: string[][] = [];

        while (index < lines.length && lines[index].includes("|")) {
          const row = cells(lines[index]);
          if (row.length === headers.length) rows.push(row);
          index++;
        }

        blocks.push({ headers, rows });
        continue;
      }

      paragraph.push(line.replace(/^[-*]\s+/, ""));
      index++;
    }

    flushParagraph();
    return blocks;
  }

  async generateChallenge(area: Area): Promise<void> {
    this.selectedArea = area;
    this.aiModalOpen = true;
    this.aiLoading = true;
    this.aiError = "";
    this.aiChallenge = null;
    this.aiSelected = null;
    this.aiSubmitted = false;

    try {
      const metric = this.globalMetrics().find((item) => item.key === area);
      if (!metric) throw new Error("Competencia no encontrada");

      const language = this.prefs.lang();
      const grade = this.prefs.grade();

      const adventures = this.data.ids.map((id) => ({
        id,
        answered: this.answered(id),
      }));

      // Recuperar el historial guardado y filtrar las respuestas
      // que pertenecen a la competencia seleccionada.
      const history = this.data.ids.flatMap((id) => {
        const saved = this.progress.get(id, grade);
        if (!saved) return [];

        const questions = this.data.byIds(saved.id, saved.grade, saved.ids);

        return saved.answers.flatMap((answerIndex, index) => {
          const question = questions[index];
          if (!question || this.areaFor(question.competencia) !== area) {
            return [];
          }

          const options = question.opciones[language];
          const questionText = question.pregunta[language];
          const correctIndex = question.respuesta;

          if (
            !Array.isArray(options) ||
            typeof questionText !== "string" ||
            !Number.isInteger(answerIndex) ||
            answerIndex < 0 ||
            answerIndex >= options.length ||
            !Number.isInteger(correctIndex) ||
            correctIndex < 0 ||
            correctIndex >= options.length
          ) {
            return [];
          }

          return [{
            adventure: id,
            question: questionText,
            selectedAnswer: options[answerIndex],
            correctAnswer: options[correctIndex],
            isCorrect: answerIndex === correctIndex,
          }];
        });
      }).slice(-30);

      this.aiChallenge = await this.ai.generate({
        language,
        grade,
        area,
        progress: [{
          area: metric.name,
          correct: metric.correct,
          answered: metric.answered,
          percent: metric.percent,
        }],
        adventures,
        history,
      });
    } catch {
      // No exponer detalles internos del Worker ni del proveedor de IA.
      // La interfaz muestra un mensaje localizado y genérico.
      this.aiError = this.i18n.t("aiGenerationError");
    } finally {
      this.aiLoading = false;
    }
  }

  closeAIModal(): void {
    this.aiModalOpen = false;
  }

  checkAIAnswer(): void {
    if (!this.aiChallenge || this.aiSelected === null || this.aiSubmitted) return;
    this.aiSubmitted = true;
  }

  get phases() { return [
    { name: this.i18n.t("diagnosis"), start: 0, end: 3 },
    { name: this.i18n.t("research"), start: 3, end: 9 },
    { name: this.i18n.t("transfer"), start: 9, end: 12 },
  ]; }

  get areas(): {
    key: Area;
    name: string;
    description: string;
  }[] { return [
    {
      key: "lectura",
      name: this.i18n.t("reading"),
      description: this.i18n.t("readingDesc"),
    },
    {
      key: "matematicas",
      name: this.i18n.t("math"),
      description: this.i18n.t("mathDesc"),
    },
    {
      key: "ciencias",
      name: this.i18n.t("science"),
      description: this.i18n.t("scienceDesc"),
    },
  ]; }

  record(id: string): Save | undefined {
    return this.progress.get(id, this.prefs.grade());
  }

  answered(id: string): number {
    return this.record(id)?.answers.length || 0;
  }

  status(id: string): string {
    const n = this.answered(id);

    return n === 12
      ? this.i18n.t("completedStatus")
      : n > 0
        ? this.i18n.t("inProgress")
        : this.i18n.t("notStartedStatus");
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

  openDeleteModal(): void {
    const dialog = this.deleteDialog?.nativeElement;
    if (!dialog || dialog.open) return;
    dialog.showModal();
  }

  closeDeleteModal(): void {
    const dialog = this.deleteDialog?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  onDeleteDialogClick(event: MouseEvent): void {
    if (event.target === this.deleteDialog?.nativeElement) {
      this.closeDeleteModal();
    }
  }

  confirmDeleteAdventure(): void {
    if (!this.selected) {
      this.closeDeleteModal();
      return;
    }

    this.progress.deleteProgress(this.selected, this.prefs.grade());
    this.closeDeleteModal();
    this.selected = null;
  }
}


import { Component, EventEmitter, Output, inject } from "@angular/core";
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
  styles: [`
    .ai-area-button { margin-top: 12px; justify-self: start; }
    .ai-modal-backdrop {
      position: fixed; inset: 0; z-index: 3000;
      display: grid; place-items: center;
      padding: 24px; background: rgba(15, 20, 17, .58);
      backdrop-filter: blur(3px);
    }
    .ai-modal {
      font-family: "DM Sans";
      display: flex; flex-direction: column; gap: 0;
      width: min(100%, 720px); max-height: min(88vh, 820px);
      overflow: hidden; background: #fff; color: #171717;
      border: 1px solid #e8e8e8; border-radius: 20px;
      box-shadow: 0 24px 80px rgba(0,0,0,.24);
    }
    .ai-modal-header {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      padding: 24px 28px 18px;
      border-bottom: 1px solid #eee;
      direction: ltr;
    }
    .ai-modal-header .eyebrow { margin: 0 0 8px; color: #777; font-size: 10px; }
    .ai-modal-header h2 { margin: 0 0 7px; font-size: clamp(22px, 3vw, 29px); line-height: 1.15; }
    .ai-modal-area { display: inline-block; color: #666; font-size: 13px; }
    .ai-modal-header > div {
      flex: 1;
      min-width: 0;
    }

    .ai-modal-close {
      order: 2;
      flex: 0 0 38px;
      width: 38px;
      height: 38px;
      margin-left: auto;
      padding: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      border: 0;
      border-radius: 50%;
      background: #f2f2f2;
      color: #222;
      font-family: "DM Sans", Arial, sans-serif;
      font-size: 25px;
      line-height: 1;
      cursor: pointer;
    }
    .ai-modal-body { padding: 24px 28px; overflow-y: auto; min-height: 120px; }
    .ai-loading {
      min-height: 230px; display: flex; flex-direction: column;
      justify-content: center; align-items: center; gap: 12px; text-align: center;
    }
    .ai-loading p { max-width: 430px; margin: 0; color: #666; line-height: 1.5; }
    .ai-loading-spinner {
      width: 38px; height: 38px; border: 4px solid #f1dce7;
      border-top-color: #f45ca7; border-radius: 50%;
      animation: ai-spin .8s linear infinite;
    }
    @keyframes ai-spin { to { transform: rotate(360deg); } }
    .ai-error-state { display: grid; justify-items: start; gap: 14px; }
    .ai-error-state p { margin: 0; color: #a32626; }
    .ai-challenge { display: grid; gap: 14px; }
    .ai-challenge h3, .ai-challenge h4, .ai-challenge p { margin: 0; }
    .ai-challenge h3 { font-size: 21px; }
    .ai-challenge h4 { font-size: 17px; line-height: 1.45; }
    .ai-context { display: grid; gap: 10px; color: #555; line-height: 1.6; min-width: 0; }
    .ai-context p { margin: 0; }
    .ai-context-table-wrap { width: 100%; overflow-x: auto; border: 1px solid #e5e5e5; border-radius: 10px; }
    .ai-context-table { width: 100%; border-collapse: collapse; min-width: 360px; font: inherit; font-size: 13px; }
    .ai-context-table th { background: #f3f4f3; color: #252525; font-weight: 700; text-align: left; }
    .ai-context-table th, .ai-context-table td { padding: 10px 12px; border-bottom: 1px solid #e8e8e8; }
    .ai-context-table tbody tr:last-child td { border-bottom: 0; }
    .ai-options { display: grid; gap: 9px; }
    .ai-options button {
      display: flex; gap: 12px; align-items: flex-start; text-align: left;
      width: 100%; padding: 13px 15px; border: 1px solid #ddd;
      border-radius: 11px; background: #fff; color: #17251b;
      font: inherit; line-height: 1.45; cursor: pointer;
    }
    .ai-options button span {
      display: grid; place-items: center; flex: 0 0 25px; height: 25px;
      border-radius: 7px; background: #f1f1f1; font-weight: 800;
    }
    .ai-options button.selected { border-color: #d84c91; background: #fff3f8; }
    .ai-options button.correct { border-color: #27834d; background: #e8f7ed; }
    .ai-options button.incorrect { border-color: #c45a5a; background: #fff0f0; }
    .ai-options button:disabled { cursor: default; opacity: 1; }
    .ai-check { justify-self: start; margin-top: 3px; }
    .ai-feedback { display: grid; gap: 8px; padding: 15px; border-radius: 11px; background: #eef7ef; line-height: 1.5; }
    .ai-feedback p { margin: 0; }
    .ai-modal-footer {
      display: flex; justify-content: space-between; align-items: center;
      gap: 18px; padding: 16px 28px 22px; border-top: 1px solid #eee;
    }
    .ai-modal-footer p { max-width: 340px; margin: 0; color: #777; font-size: 11px; line-height: 1.45; }
    .ai-modal-done {
      flex: 0 0 auto; padding: 11px 16px; border: 0; border-radius: 9px;
      background: #f45ca7; color: #171717; font-size: 12px; font-weight: 700;
    }
    @media (max-width: 560px) {
      .ai-modal-backdrop { padding: 10px; align-items: end; }
      .ai-modal { width: 100%; max-height: 94dvh; border-radius: 18px 18px 12px 12px; }
      .ai-modal-header { padding: 20px 18px 15px; }
      .ai-modal-body { padding: 20px 18px; }
      .ai-modal-footer { align-items: stretch; flex-direction: column; padding: 14px 18px 18px; }
      .ai-modal-footer p { max-width: none; }
      .ai-modal-done, .ai-check { width: 100%; }
      .ai-area-button { width: 100%; }
    }
  `],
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
                  ? (prefs.lang() === 'eu' ? 'Erronka sortzen…' : 'Generando reto…')
                  : (prefs.lang() === 'eu' ? 'Praktikatu IArekin' : 'Practicar con IA') }}
              </button>
            </article>

          </div>
        </section>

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
                [attr.aria-label]="prefs.lang() === 'eu' ? 'Itxi' : 'Cerrar'"
                (click)="closeAIModal()"
              >×</button>
            </header>

            <div class="ai-modal-body">
              <div class="ai-loading" *ngIf="aiLoading" role="status">
                <span class="ai-loading-spinner" aria-hidden="true"></span>
                <strong>{{ prefs.lang() === 'eu' ? 'Zure erronka prestatzen…' : 'Estamos preparando tu reto…' }}</strong>
                <p>{{ prefs.lang() === 'eu' ? 'Zure aurrerapenaren arabera egokitutako jarduera sortzen ari gara.' : 'La IA está creando una actividad adaptada a tu progreso.' }}</p>
              </div>

              <div class="ai-error-state" *ngIf="aiError" role="alert">
                <p>{{ aiError }}</p>
                <button
                  type="button"
                  class="learning-continue"
                  [disabled]="aiLoading || !selectedArea"
                  (click)="generateChallenge(selectedArea!)"
                >{{ prefs.lang() === 'eu' ? 'Berriro saiatu' : 'Volver a intentarlo' }}</button>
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
                <h4>{{ challenge.question }}</h4>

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
                  {{ prefs.lang() === 'eu' ? 'Erantzuna egiaztatu' : 'Comprobar respuesta' }}
                </button>

                <div class="ai-feedback" *ngIf="aiSubmitted" role="status">
                  <strong>
                    {{ aiSelected === challenge.answerIndex
                      ? (prefs.lang() === 'eu' ? 'Oso ondo!' : '¡Muy bien!')
                      : (prefs.lang() === 'eu' ? 'Berrikusi azalpena' : 'Vamos a revisar la explicación') }}
                  </strong>
                  <p>{{ challenge.explanation }}</p>
                  <p *ngIf="challenge.hint">
                    <b>{{ prefs.lang() === 'eu' ? 'Gogoratu:' : 'Recuerda:' }}</b>
                    {{ challenge.hint }}
                  </p>
                </div>
              </article>
            </div>
          </section>
        </div>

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

        </ng-container>

        <ng-template #noProgress>
          <p class="learning-empty">
            {{ i18n.t('notStarted') }}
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
    } catch (error: any) {
        console.error("ERRONKA AI challenge error:", error);
        console.error("Respuesta del servidor:", error?.error);

        const detail = error?.error?.detail;

        this.aiError = detail
          ? `Error de OpenAI: ${detail}`
          : this.prefs.lang() === "eu"
            ? "Ezin izan da erronka sortu. Saiatu berriro geroago."
            : "No se ha podido generar el reto. Inténtalo de nuevo más tarde.";
    }  finally {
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
}

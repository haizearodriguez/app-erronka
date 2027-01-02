import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  ViewChild,
  ElementRef,
  inject,
} from "@angular/core";

import { NgFor, NgIf } from "@angular/common";
import { AdventureService } from "../services/adventure.service";
import { PreferencesService } from "../services/preferences.service";
import { ProgressService } from "../services/progress.service";
import { NarrativeService } from "../services/narrative.service";
import { I18nService } from "../services/i18n.service";
import { ArabicHintsService } from "../services/arabic-hints.service";
import { ChatMessageComponent } from "../components/chat-message.component";
import { ChatLine } from "../models/chat.model";
import { Question, Save } from "../models/adventure.model";


@Component({
  selector: "app-adventure",
  standalone: true,
  imports: [NgFor, NgIf, ChatMessageComponent],

  template: `
    <section class="investigation-screen">

      <!-- =================================
           CABECERA
      ================================= -->

      <header class="investigation-top">

        <div class="investigation-title">
          <strong>{{ data.title(id, prefs.lang()) }}</strong>
          <span>{{ prefs.grade() }} {{ i18n.t('educationLevel') }}</span>
        </div>

        <div class="lesson-progress">

          <div
            class="lesson-bar"
            role="progressbar"
            [attr.aria-label]="i18n.t('progress')"
            aria-valuemin="0"
            aria-valuemax="12"
            [attr.aria-valuenow]="answers.length"
          >
            <span
              [style.width.%]="(answers.length * 100) / 12"
            ></span>
          </div>

          <strong>{{ step < 12 ? step + 1 : 12 }}/12</strong>

          <p>{{ phase }}</p>

        </div>

        <button
          class="finish-link lesson-btn"
          type="button"
          (click)="exit.emit()"
         >
          {{ i18n.t('finish') }}
        </button>

      </header>


      <!-- =================================
           CUERPO PRINCIPAL
      ================================= -->

      <div class="investigation-body">

        <!-- PANEL DE EVIDENCIAS -->

        <aside class="investigation-evidence desktop-evidence">
          <div class="evidence-head">
            <p>{{ i18n.t('evidence') }}</p>
          </div>
          <div class="evidence-sheet">
            <h3>{{ i18n.t('caseData') }}</h3>
            <p *ngIf="!evidence.length">
              {{ i18n.t('noEvidence') }}
            </p>
            <div *ngFor="let item of evidence" class="evidence-row">
              <span>{{ item[0] }}</span>
              <strong>{{ item[1] }}</strong>
            </div>
            <a
              [href]="data.sources[id][1]"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ i18n.t('officialData') }} ↗
            </a>
          </div>
        </aside>

        <dialog
          #evidenceDialog
          class="evidence-dialog"
          aria-label="Evidencias"
          (click)="onEvidenceDialogClick($event)"
        >
          <aside class="investigation-evidence mobile-evidence">
            <div class="evidence-head">
              <p>{{ i18n.t('evidence') }}</p>
              <button
                class="evidence-close"
                type="button"
                (click)="closeEvidence()"
              >✕</button>
            </div>
            <div class="evidence-sheet">
              <h3>{{ i18n.t('caseData') }}</h3>
              <p *ngIf="!evidence.length">
                {{ i18n.t('noEvidence') }}
              </p>
              <div *ngFor="let item of evidence" class="evidence-row">
                <span>{{ item[0] }}</span>
                <strong>{{ item[1] }}</strong>
              </div>
              <a
                [href]="data.sources[id][1]"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ i18n.t('officialData') }} ↗
              </a>
            </div>
          </aside>
        </dialog>


        <!-- =================================
             PANEL DE CHAT CON SCROLL
        ================================= -->

        <div
          class="investigation-chat lesson"
          #chatScroll
          role="region"
          [attr.aria-label]="i18n.t('adventure')"
          tabindex="0"
        >

          <!-- =================================
               HISTORIAL DE MENSAJES
          ================================= -->

          <app-chat-message
            *ngFor="let line of history; trackBy: byIndex"
            [line]="line"
          ></app-chat-message>


          <!-- =================================
               INTRODUCCIÓN PASO A PASO
          ================================= -->

          <div
            *ngIf="mode === 'intro'"
            class="chat-actions intro-actions"
          >

            <button
              type="button"
              class="lesson-btn"
              (click)="advanceIntro()"
            >
              {{
                introVisible < introMessages.length
                  ? i18n.t('continue')
                  : i18n.t('startResearch')
              }}
            </button>

          </div>


          <!-- =================================
               PREGUNTA ACTUAL
          ================================= -->

          <article
            *ngIf="mode === 'playing' && step < questions.length"
            class="investigation-question"
          >

            <!-- MENSAJE DE ANE O MIKEL -->

            <app-chat-message
              [line]="current"
            ></app-chat-message>


            <!-- OPCIONES DE RESPUESTA -->

            <div class="lesson-options">

              <button
                *ngFor="let i of order(); let j = index"
                type="button"
                class="lesson-option"

                [class.selected]="selected === i && !checked"

                [class.correct]="
                  checked &&
                  i === questions[step].respuesta
                "

                [class.wrong]="
                  checked &&
                  selected === i &&
                  i !== questions[step].respuesta
                "

                [attr.aria-pressed]="selected === i"

                [disabled]="checked"

                (click)="chooseAnswer(i)"
              >

                <span class="lesson-letter">
                  {{
                    checked && i === questions[step].respuesta
                      ? "✓"
                      : checked && selected === i
                        ? "✗"
                        : letters[j]
                  }}
                </span>

                {{ questions[step].opciones[prefs.lang()][i] }}

              </button>

            </div>


            <!-- BOTÓN COMPROBAR / CONTINUAR -->

            <div class="chat-actions question-actions">

              <button
                *ngIf="!checked"
                type="button"
                class="lesson-btn"
                [disabled]="hintLevel >= 2"
                [attr.aria-expanded]="hintLevel > 0"
                aria-controls="arabic-hint-panel"
                (click)="showArabicHint()"
              >
                {{ hintLevel === 0
                  ? 'التلميح الأول · Pista 1'
                  : 'التلميح الثاني · Pista 2' }}
              </button>

              <button
                *ngIf="!checked"
                type="button"
                class="lesson-btn"
                [disabled]="selected === null"
                (click)="check()"
              >
                {{ i18n.t('check') }}
              </button>

              <button
                *ngIf="checked"
                type="button"
                class="lesson-btn"
                (click)="next()"
              >
                {{ step === 11 ? i18n.t('results') : i18n.t('continue') }}
              </button>

            </div>

            <section
              *ngIf="hintLevel > 0 && !checked"
              id="arabic-hint-panel"
              class="arabic-hint-panel"
              lang="ar"
              dir="rtl"
              aria-live="polite"
            >
              <div class="arabic-hint-item">
                <p class="arabic-hint-label">التلميح الأول · Pista 1</p>
                <p class="arabic-hint-text">{{ firstArabicHint }}</p>
              </div>
              <div class="arabic-hint-item" *ngIf="hintLevel >= 2">
                <p class="arabic-hint-label">التلميح الثاني · Pista 2</p>
                <p class="arabic-hint-text">{{ secondArabicHint }}</p>
              </div>
            </section>

          </article>


          <!-- =================================
               RESULTADOS FINALES
          ================================= -->

          <article
            *ngIf="mode === 'done'"
            class="result-card"
          >

            <h2>{{ i18n.t('investigationDone') }}</h2>

            <p>
              {{ i18n.t('hits') }}: {{ total() }}/{{ questions.length }}
            </p>

            <p>
              {{ i18n.t('diagnosis') }} {{ score(0, 3) }}/3 ·
              {{ i18n.t('research') }} {{ score(3, 9) }}/6 ·
              {{ i18n.t('transfer') }} {{ score(9, 12) }}/3
            </p>

            <!-- REPETIR DENTRO DEL CHAT -->

            <div class="chat-actions result-actions">

              <button
                type="button"
                class="lesson-btn"
                (click)="restart()"
              >
                {{ i18n.t('repeat') }}
              </button>

            </div>

          </article>

        </div>

      </div>


      <!-- =================================
           FOOTER DE RETROALIMENTACIÓN
      ================================= -->

      <footer
        class="investigation-actions lesson-footer"
        [class.ok]="checked && isCorrect"
        [class.ko]="checked && !isCorrect"
      >

        <!-- VER EVIDENCIAS -->

        <button
          type="button"
          class="show-evidence"
          (click)="openEvidence()"
        >
          {{ i18n.t('viewEvidence') }}
        </button>


        <!-- RETROALIMENTACIÓN -->

        <div class="lesson-feedback" role="status">

          <ng-container *ngIf="checked && mode === 'playing'">

            <strong>
              {{
                isCorrect
                  ? i18n.t('wellDone')
                  : i18n.t('reviewAnswer')
              }}
            </strong>

            <span>
              {{ questions[step].retroalimentacion[prefs.lang()] }}
            </span>

          </ng-container>

        </div>

      </footer>


      <!-- =================================
           MODAL PARA REANUDAR
      ================================= -->

      <dialog
        #resumeDialog
        *ngIf="mode === 'resume'"
        class="resume-overlay"
        aria-labelledby="resume-title"
      >

        <div class="resume-dialog">

          <h2 id="resume-title">
            {{
              answers.length >= questions.length
                ? i18n.t('investigationDone')
                : i18n.t('welcomeBack')
            }}
          </h2>

          <p class="resume-description">
            {{
              answers.length >= questions.length
                ? i18n.t('doneAll')
                : i18n.t('resumeQuestion')
            }}
          </p>

          <p class="resume-progress">
            {{ answers.length }} de {{ questions.length }}
            {{ i18n.t('answered') }}.
          </p>

          <div class="resume-actions">

            <button
              type="button"
              class="resume-main"
              (click)="continueSaved()"
            >
              {{
                answers.length >= questions.length
                  ? i18n.t('results')
                  : i18n.t('continue')
              }}
            </button>

            <button
              type="button"
              class="resume-second"
              (click)="restart()"
            >
              {{ i18n.t('startOver') }}
            </button>

          </div>

        </div>

      </dialog>

    </section>
  `,
})

export class AdventurePage implements OnChanges {

  @Input({ required: true }) id = "plazas";

  @Output() exit = new EventEmitter<void>();

  @ViewChild("chatScroll")
  chatScroll?: ElementRef<HTMLElement>;

  readonly data = inject(AdventureService);
  readonly prefs = inject(PreferencesService);
  readonly progress = inject(ProgressService);
  readonly narrative = inject(NarrativeService);
  readonly i18n = inject(I18nService);
  readonly arabicHints = inject(ArabicHintsService);

  mode: "intro" | "resume" | "playing" | "done" = "intro";

  answers: number[] = [];
  step = 0;

  @ViewChild("resumeDialog")
  set resumeDialog(ref: ElementRef<HTMLDialogElement> | undefined) {
    const dialog = ref?.nativeElement;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }

  @ViewChild("evidenceDialog") private evidenceDialog?: ElementRef<HTMLDialogElement>;

  openEvidence(): void {
    const dialog = this.evidenceDialog?.nativeElement;
    if (dialog && !dialog.open) dialog.showModal();
  }

  closeEvidence(): void {
    const dialog = this.evidenceDialog?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  onEvidenceDialogClick(event: MouseEvent): void {
    if (event.target === this.evidenceDialog?.nativeElement) {
      this.closeEvidence();
    }
  }

  selected: number | null = null;
  checked = false;
  hintLevel = 0;

  readonly letters = ["A", "B", "C", "D"];

  questions: Question[] = [];

  // MENSAJES DE INTRODUCCIÓN

  get introMessages(): ChatLine[] {
    return this.narrative.introduction(this.id, this.prefs.lang());
  }
  introVisible = 0;


  // =================================
  // DATOS DE EVIDENCIAS
  // =================================

  
    get evidence(): string[][] {
      const q = this.questions[
        Math.min(this.step, this.questions.length - 1)
      ];

      if (!q) return [];

      return this.data.evidence(this.id, q.caso_id).map(([label, value]) => {
        const translatedLabel = label
          .split(" · ")
          .filter((part) => {
            const clean = part.trim().toLowerCase();
            return clean !== "datos" && clean !== "";
          })
          .map((part) => {
            const clean = part.trim();

            // Los números de arrays se muestran como registros.
            if (/^\d+$/.test(clean)) {
              return `${this.i18n.t("record")} ${clean}`;
            }

            const normalized = clean
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/^_+|_+$/g, "");

            const key = `evidenceField_${normalized}`;
            const translated = this.i18n.t(key);

            // Si falta traducción, mostramos un nombre legible,
            // nunca la clave técnica evidenceField_...
            return translated !== key
              ? translated
              : clean.replace(/_/g, " ");
          })
          .join(" · ");

        return [translatedLabel, value];
      });
    }



  // =================================
  // CONVERTIR PREGUNTA EN MENSAJE
  // =================================

  private questionLine(q: Question): ChatLine {

    const text = q.pregunta[this.prefs.lang()];
    const m = /^(Ane|Mikel):\s*/.exec(text);

    return {
      speaker: m
        ? (m[1].toLowerCase() as "ane" | "mikel")
        : q.personaje,

      text: m
        ? text.slice(m[0].length)
        : text,
    };
  }


  get current(): ChatLine {
    return this.questionLine(this.questions[this.step]);
  }


  // =================================
  // HISTORIAL DE CONVERSACIÓN
  // =================================

  get history(): ChatLine[] {

    const lang = this.prefs.lang();

    // Solo mostramos los mensajes de introducción
    // que el estudiante ya ha decidido revelar.

    const lines: ChatLine[] = [
      ...this.introMessages.slice(0, this.introVisible)
    ];

    // Historial de preguntas ya contestadas.

    for (let i = 0; i < this.step; i++) {

      const q = this.questions[i];
      const a = this.answers[i];

      if (!q || a === undefined) continue;

      const before = this.narrative.beforeQuestion(i, lang);

      if (before) lines.push(before);

      lines.push(
        this.questionLine(q),

        {
          speaker: "student",
          kind: "answer",
          text:
            (a === q.respuesta ? "✓ " : "✗ ") +
            q.opciones[lang][a],
        },

        {
          speaker: q.personaje === "ane" ? "mikel" : "ane",
          kind: "feedback",
          text: q.retroalimentacion[lang],
        }
      );

      const after = this.narrative.afterAnswer(i, lang);

      if (after) lines.push(after);
    }

    // Mensaje previo a la pregunta actual.

    if (
      this.mode === "playing" &&
      this.step < this.questions.length
    ) {

      const before = this.narrative.beforeQuestion(
        this.step,
        lang
      );

      if (before) lines.push(before);
    }

    return lines;
  }


  byIndex(i: number) {
    return i;
  }


  // =================================
  // COMPROBAR RESPUESTA
  // =================================

  get firstArabicHint(): string {
    const question = this.questions[this.step];
    return question ? this.arabicHints.getHints(this.id, question).first : "";
  }

  get secondArabicHint(): string {
    const question = this.questions[this.step];
    return question ? this.arabicHints.getHints(this.id, question).second : "";
  }

  showArabicHint() {
    if (this.mode !== "playing" || this.checked || this.hintLevel >= 2) return;
    this.hintLevel++;
    this.scrollDown();
  }

  get isCorrect() {
    return this.selected === this.questions[this.step]?.respuesta;
  }


  // =================================
  // FASE ACTUAL
  // =================================

  get phase() {

    return this.step < 3
      ? this.i18n.t("diagnosis")
      : this.step < 9
        ? this.step === 8
          ? this.i18n.t("decision")
          : this.i18n.t("research")
        : this.step < 12
          ? this.i18n.t("transfer")
          : this.i18n.t("results");
  }


  // =================================
  // INICIALIZACIÓN
  // =================================

  ngOnChanges() {
    this.load(this.progress.get(this.id, this.prefs.grade()));
  }

  private load(saved?: Save) {
    const grade = this.prefs.grade();

    this.selected = null;
    this.checked = false;
    this.hintLevel = 0;
    this.closeEvidence();

    this.answers = [...(saved?.answers || [])];
    const savedQuestions = saved
      ? this.data.byIds(this.id, grade, saved.ids)
      : [];

    // Si una partida antigua ya no coincide con el banco, se descarta completa.
    if (saved && savedQuestions.length !== 12) {
      this.progress.resetAttempt(this.id, grade);
      saved = undefined;
      this.answers = [];
    }

    this.questions = saved
      ? savedQuestions
      : this.data.pick(this.id, grade);
    this.step = this.answers.length;

    // Aventura nueva: solo el primer mensaje. Guardada: todos.
    this.introVisible = saved
      ? this.introMessages.length
      : Math.min(1, this.introMessages.length);

    this.mode = this.step
      ? "resume"
      : this.introMessages.length
        ? "intro"
        : "playing";
  }


  // =================================
  // AVANZAR POR LA INTRODUCCIÓN
  // =================================

  advanceIntro() {

    if (this.mode !== "intro") return;

    // Revelar el siguiente mensaje.

    if (this.introVisible < this.introMessages.length) {

      this.introVisible++;

    } else {

      // Ya se han mostrado todos los mensajes.
      // Comenzamos la investigación.

      this.mode = "playing";
      this.selected = null;
      this.checked = false;
      this.hintLevel = 0;

    }

    this.scrollDown();
  }


  // =================================
  // CONTINUAR AVENTURA GUARDADA
  // =================================

  continueSaved() {

    this.mode =
      this.step >= this.questions.length
        ? "done"
        : "playing";

    this.introVisible = this.introMessages.length;

    this.scrollDown();
  }


  // =================================
  // ORDEN DE OPCIONES
  // =================================

  order(): number[] {

    const n =
      this.questions[this.step]?.opciones.es.length || 0;

    const shift =
      (
        this.step * 2 +
        this.prefs.grade() +
        this.id.length
      ) % (n || 1);

    return Array.from(
      { length: n },
      (_, i) => (i + shift) % n
    );
  }


  // =================================
  // SELECCIONAR RESPUESTA
  // =================================

  chooseAnswer(i: number) {

    if (
      this.mode === "playing" &&
      !this.checked &&
      i >= 0 &&
      i < (
        this.questions[this.step]?.opciones.es.length || 0
      )
    ) {

      this.selected = i;
    }
  }


  // =================================
  // COMPROBAR RESPUESTA
  // =================================

  check() {

    if (
      this.selected === null ||
      this.checked ||
      this.mode !== "playing"
    ) {
      return;
    }

    this.checked = true;

    this.answers.push(this.selected);

    this.progress.save(
      this.id,
      this.prefs.grade(),
      this.questions.map((q) => q.id),
      this.answers
    );

    this.scrollDown();
  }


  // =================================
  // SIGUIENTE PREGUNTA
  // =================================

  next() {

    if (!this.checked) return;

    this.step = this.answers.length;

    this.selected = null;
    this.checked = false;
    this.hintLevel = 0;

    if (this.step >= this.questions.length) {
      this.mode = "done";
    }

    this.scrollDown();
  }


  // =================================
  // PUNTUACIÓN POR FASE
  // =================================

  score(a: number, b: number) {

    return this.answers
      .slice(a, b)
      .filter(
        (v, i) => v === this.questions[a + i]?.respuesta
      )
      .length;
  }


  total() {
    return this.score(0, this.questions.length);
  }


  // =================================
  // REPETIR AVENTURA
  // =================================

  restart() {
    this.progress.resetAttempt(this.id, this.prefs.grade());
    this.load();
    this.scrollDown();
  }


  // =================================
  // DESPLAZAR CHAT HACIA ABAJO
  // =================================

  private scrollDown() {

    setTimeout(() => {

      const el = this.chatScroll?.nativeElement;

      if (el) {

        el.scrollTo({
          top: el.scrollHeight,
          behavior: "smooth",
        });

      }

    }, 50);
  }
}

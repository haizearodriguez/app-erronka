
import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  ViewChild,
  ElementRef,
  inject,
} from "@angular/core";

import { NgFor, NgIf } from "@angular/common";
import { AdventureService } from "../services/adventure.service";
import { PreferencesService } from "../services/preferences.service";
import { ProgressService } from "../services/progress.service";
import { NarrativeService } from "../services/narrative.service";
import { ChatMessageComponent } from "../components/chat-message.component";
import { ChatLine } from "../models/chat.model";
import { Question } from "../models/adventure.model";

@Component({
  selector: "app-adventure",
  standalone: true,
  imports: [NgFor, NgIf, ChatMessageComponent],

  styles: [
    `
      /* =================================
         POPUP DE REANUDACIÓN ERRONKA
      ================================= */

      .resume-overlay {
        position: fixed;
        inset: 0;
        z-index: 1200;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(23, 23, 23, 0.55);
        backdrop-filter: blur(2px);
      }

      .resume-dialog {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        width: 100%;
        max-width: 390px;
        max-height: calc(100vh - 40px);
        overflow-y: auto;
        padding: 34px 30px 28px;
        border-radius: 18px;
        background: #fff;
        color: #171717;
        font-family: "DM Sans", sans-serif;
        text-align: center;
        box-shadow: 0 15px 45px rgba(0, 0, 0, 0.12);
      }

      .resume-dialog h2 {
        width: 100%;
        margin: 0;
        font-family: "DM Sans", sans-serif;
        font-size: 21px;
        font-weight: 700;
        line-height: 1.3;
        color: #171717;
      }

      .resume-description {
        max-width: 290px;
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
        color: #666;
      }

      .resume-progress {
        margin: 2px 0 8px;
        font-size: 12px;
        font-weight: 600;
        color: #079f5a;
      }

      .resume-actions {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        width: 100%;
        gap: 10px;
      }

      .resume-actions button {
        box-sizing: border-box;
        width: 100%;
        min-height: 46px;
        padding: 11px 18px;
        border-radius: 11px;
        font-family: "DM Sans", sans-serif;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.2s, transform 0.2s;
      }

      .resume-main {
        border: none;
        border-bottom: 3px solid #a8c72c;
        background: #d9f45f;
        color: #171717;
      }

      .resume-main:hover {
        background: #c9e64c;
        transform: translateY(-1px);
      }

      .resume-second {
        border: 1px solid #ddd;
        background: #fff;
        color: #171717;
      }

      .resume-second:hover {
        background: #f5f5f5;
      }

      @media (max-width: 480px) {
        .resume-dialog {
          max-width: 360px;
          padding: 28px 22px 24px;
        }
      }


      /* =================================
         BOTONES DENTRO DEL CHAT
      ================================= */

      .chat-actions {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        margin-top: 14px;
        padding-top: 12px;
        gap: 10px;
      }

      .chat-actions .lesson-btn {
        min-width: 135px;
        min-height: 42px;
        padding: 10px 22px;
        border: none;
        border-radius: 9px;
        background: #d9f45f;
        color: #171717;
        font-family: "DM Sans", sans-serif;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition:
          background 0.2s,
          transform 0.2s;
      }

      /* Botón desactivado */

      .chat-actions .lesson-btn:disabled {
        background: #e5e5e5;
        color: #999;
        opacity: 1;
        cursor: not-allowed;
        transform: none;
        box-shadow: none;
      }

      /* Botón activo */

      .chat-actions .lesson-btn:not(:disabled) {
        background: #d9f45f;
        color: #171717;
      }

      .chat-actions .lesson-btn:hover:not(:disabled) {
        background: #c9e64c;
        transform: translateY(-1px);
      }

      .chat-actions .lesson-btn:focus-visible {
        outline: 2px solid #079f5a;
        outline-offset: 3px;
      }

      /* Separación para la introducción */

      .intro-actions {
        border-top: 1px solid #eee;
      }

      /* Separación para las opciones */

      .question-actions {
        border-top: 1px solid rgba(255, 255, 255, 0.25);
      }

      /* =================================
         RESULTADOS
      ================================= */

      .result-card {
        padding: 20px;
        border-radius: 12px;
        background: #e5f5e7;
        color: #171717;
      }

      .result-card h2 {
        margin-top: 0;
        margin-bottom: 16px;
      }

      .result-card p {
        line-height: 1.5;
      }

      .result-actions {
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid rgba(0, 0, 0, 0.08);
      }

      @media (max-width: 760px) {
        .chat-actions .lesson-btn {
          width: 100%;
        }
      }
    `,
  ],

  template: `
    <section class="investigation-screen">

      <!-- =================================
           CABECERA
      ================================= -->

      <header class="investigation-top">

        <div class="investigation-title">
          <strong>{{ data.title(id, prefs.lang()) }}</strong>
          <span>{{ prefs.grade() }}.º ESO</span>
        </div>

        <div class="lesson-progress">

          <div
            class="lesson-bar"
            role="progressbar"
            aria-label="Progreso"
            aria-valuemin="0"
            aria-valuemax="12"
            [attr.aria-valuenow]="answers.length"
          >
            <span
              [style.width.%]="(answers.length * 100) / 12"
            ></span>
          </div>

          <strong>{{ step < 12 ? step + 1 : 12 }}/12</strong>

          <small>{{ phase }}</small>

        </div>

        <button
          class="finish-link"
          type="button"
          (click)="exit.emit()"
        >
          Finalizar
        </button>

      </header>


      <!-- =================================
           CUERPO PRINCIPAL
      ================================= -->

      <div class="investigation-body">

        <!-- PANEL DE EVIDENCIAS -->

        <aside
          class="investigation-evidence"
          [class.open]="evidenceOpen"
          aria-label="Evidencias"
        >

          <div class="evidence-head">

            <h2>Evidencias</h2>

            <button
              class="evidence-close"
              type="button"
              (click)="evidenceOpen = false"
            >
              ✕
            </button>

          </div>

          <div class="evidence-sheet">

            <h3>Datos del caso</h3>

            <p *ngIf="!evidence.length">
              No hay datos adicionales verificados para mostrar en este caso.
            </p>

            <div
              *ngFor="let item of evidence"
              class="evidence-row"
            >
              <span>{{ item[0] }}</span>
              <strong>{{ item[1] }}</strong>
            </div>

            <a
              [href]="data.sources[id][1]"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ficha oficial de los datos ↗
            </a>

          </div>

        </aside>


        <!-- =================================
             PANEL DE CHAT CON SCROLL
        ================================= -->

        <div
          class="investigation-chat lesson"
          #chatScroll
          role="region"
          aria-label="Aventura"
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
                  ? "Continuar"
                  : "Empezar investigación"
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
                [disabled]="selected === null"
                (click)="check()"
              >
                Comprobar
              </button>

              <button
                *ngIf="checked"
                type="button"
                class="lesson-btn"
                (click)="next()"
              >
                {{ step === 11 ? "Ver resultados" : "Continuar" }}
              </button>

            </div>

          </article>


          <!-- =================================
               RESULTADOS FINALES
          ================================= -->

          <article
            *ngIf="mode === 'done'"
            class="result-card"
          >

            <h2>¡Investigación completada!</h2>

            <p>
              Aciertos: {{ total() }}/{{ questions.length }}
            </p>

            <p>
              Diagnóstico {{ score(0, 3) }}/3 ·
              Investigación {{ score(3, 9) }}/6 ·
              Transferencia {{ score(9, 12) }}/3
            </p>

            <!-- REPETIR DENTRO DEL CHAT -->

            <div class="chat-actions result-actions">

              <button
                type="button"
                class="lesson-btn"
                (click)="restart()"
              >
                Repetir aventura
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
          (click)="evidenceOpen = true"
        >
          ☷ Ver evidencias
        </button>


        <!-- RETROALIMENTACIÓN -->

        <div class="lesson-feedback" role="status">

          <ng-container *ngIf="checked && mode === 'playing'">

            <strong>
              {{
                isCorrect
                  ? "¡Muy bien!"
                  : "Revisa la respuesta señalada."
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

      <div
        *ngIf="mode === 'resume'"
        class="resume-overlay"
      >

        <div
          class="resume-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-title"
        >

          <h2 id="resume-title">
            {{
              answers.length >= questions.length
                ? "¡Investigación completada!"
                : "¡Bienvenido de nuevo!"
            }}
          </h2>

          <p class="resume-description">
            {{
              answers.length >= questions.length
                ? "Has terminado todas las preguntas de esta aventura."
                : "¿Quieres continuar donde lo dejaste o empezar de nuevo?"
            }}
          </p>

          <p class="resume-progress">
            {{ answers.length }} de {{ questions.length }}
            preguntas respondidas.
          </p>

          <div class="resume-actions">

            <button
              type="button"
              class="resume-main"
              (click)="continueSaved()"
            >
              {{
                answers.length >= questions.length
                  ? "Ver resultados"
                  : "Continuar"
              }}
            </button>

            <button
              type="button"
              class="resume-second"
              (click)="restart()"
            >
              Empezar de nuevo
            </button>

          </div>

        </div>

      </div>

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

  mode: "intro" | "resume" | "playing" | "done" = "intro";

  answers: number[] = [];
  step = 0;

  evidenceOpen = false;

  selected: number | null = null;
  checked = false;

  readonly letters = ["A", "B", "C", "D"];

  questions: Question[] = [];

  // MENSAJES DE INTRODUCCIÓN

  introMessages: ChatLine[] = [];
  introVisible = 0;


  // =================================
  // DATOS DE EVIDENCIAS
  // =================================

  get evidence() {

    const q = this.questions[
      Math.min(this.step, this.questions.length - 1)
    ];

    return q
      ? this.data.evidence(this.id, q.caso_id)
      : [];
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

  get isCorrect() {
    return this.selected === this.questions[this.step]?.respuesta;
  }


  // =================================
  // FASE ACTUAL
  // =================================

  get phase() {

    return this.step < 3
      ? "Diagnóstico"
      : this.step < 9
        ? this.step === 8
          ? "Decisión"
          : "Investigación"
        : this.step < 12
          ? "Transferencia"
          : "Resultados";
  }


  // =================================
  // INICIALIZACIÓN
  // =================================

  ngOnChanges(_: SimpleChanges) {

    this.selected = null;
    this.checked = false;
    this.evidenceOpen = false;

    const saved = this.progress.get(
      this.id,
      this.prefs.grade()
    );

    this.answers = [...(saved?.answers || [])];

    this.questions = saved
      ? this.data.byIds(
          this.id,
          this.prefs.grade(),
          saved.ids
        )
      : this.data.pick(
          this.id,
          this.prefs.grade()
        );

    this.step = this.answers.length;

    // Cargamos todos los mensajes de introducción.

    this.introMessages = this.narrative.introduction(
      this.id,
      this.prefs.lang()
    );

    // Si es una aventura nueva, mostramos solo el primero.
    // Si es una aventura guardada, conservamos el historial completo.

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

    this.progress.clear(
      this.id,
      this.prefs.grade()
    );

    this.questions = this.data.pick(
      this.id,
      this.prefs.grade()
    );

    this.answers = [];
    this.step = 0;

    this.selected = null;
    this.checked = false;

    this.evidenceOpen = false;

    // Reiniciar los mensajes iniciales.

    this.introMessages = this.narrative.introduction(
      this.id,
      this.prefs.lang()
    );

    this.introVisible = Math.min(
      1,
      this.introMessages.length
    );

    this.mode = this.introMessages.length
      ? "intro"
      : "playing";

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

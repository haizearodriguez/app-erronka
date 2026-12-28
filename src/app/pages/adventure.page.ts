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
      .resume-overlay {
        position: fixed;
        inset: 0;
        z-index: 1200;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: #0008;
      }
      .resume-dialog {
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 100%;
        max-width: 420px;
        max-height: 100%;
        overflow-y: auto;
        padding: 24px;
        border-radius: 18px;
        background: #fff;
        color: #111;
        text-align: center;
      }
      .resume-dialog app-chat-message {
        text-align: left;
      }
      .resume-dialog h2,
      .resume-dialog p {
        margin: 0;
      }
      .resume-dialog button {
        min-height: 50px;
        flex-shrink: 0;
        border-radius: 14px;
        font-weight: 700;
        color: #111;
      }
      .resume-main {
        border: 0;
        border-bottom: 4px solid #9dba1f;
        background: #d9f45f;
      }
      .resume-second {
        border: 2px solid #ddd;
        background: #fff;
      }
    `,
  ],
  template: `
    <section class="investigation-screen">
      <header class="investigation-top">
        <div class="investigation-title">
          <strong>{{ data.title(id, prefs.lang()) }}</strong
          ><span>{{ prefs.grade() }}.º ESO</span>
        </div>
        <div class="lesson-progress">
          <div
            class="lesson-bar"
            role="progressbar"
            aria-label="Progreso de la aventura"
            aria-valuemin="0"
            aria-valuemax="12"
            [attr.aria-valuenow]="answers.length"
          >
            <span [style.width.%]="(answers.length * 100) / 12"></span>
          </div>
          <strong>{{ step < 12 ? step + 1 : 12 }}/12</strong>
          <small>{{ phase }}</small>
        </div>
        <button class="finish-link" type="button" (click)="exit.emit()">
          Finalizar
        </button>
      </header>
      <div class="investigation-body">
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
              aria-label="Cerrar evidencias"
            >
              ✕
            </button>
          </div>
          <div class="evidence-sheet">
            <h3>Datos del caso</h3>
            <div *ngFor="let item of evidence" class="evidence-row">
              <span>{{ item[0] }}</span
              ><strong>{{ item[1] }}</strong>
            </div>
            <a
              [href]="data.sources[id][1]"
              target="_blank"
              rel="noopener noreferrer"
              >Fuente original ↗</a
            >
          </div>
        </aside>
        <div
          class="investigation-chat lesson"
          #chatScroll
          role="region"
          aria-label="Aventura"
          tabindex="0"
        >
          <app-chat-message
            *ngFor="let line of history; trackBy: byIndex"
            [line]="line"
          ></app-chat-message>
          <article
            *ngIf="mode === 'playing' && step < questions.length"
            class="investigation-question"
          >
            <app-chat-message [line]="current"></app-chat-message>
            <div class="lesson-options">
              <button
                *ngFor="let i of order(); let j = index"
                type="button"
                class="lesson-option"
                [class.selected]="selected === i && !checked"
                [class.correct]="checked && i === questions[step].respuesta"
                [class.wrong]="
                  checked && selected === i && i !== questions[step].respuesta
                "
                [attr.aria-pressed]="selected === i"
                [disabled]="checked"
                (click)="chooseAnswer(i)"
              >
                <span class="lesson-letter">{{
                  checked && i === questions[step].respuesta
                    ? "✓"
                    : checked && selected === i
                      ? "✗"
                      : letters[j]
                }}</span>
                {{ questions[step].opciones[prefs.lang()][i] }}
              </button>
            </div>
          </article>
          <article *ngIf="mode === 'done'" class="result-card">
            <h2>¡Investigación completada!</h2>
            <p>Aciertos: {{ total() }}/{{ questions.length }}</p>
            <p>
              Diagnóstico {{ score(0, 3) }}/3 · Investigación
              {{ score(3, 9) }}/6 · Transferencia {{ score(9, 12) }}/3
            </p>
          </article>
        </div>
      </div>
      <footer
        class="investigation-actions lesson-footer"
        [class.ok]="checked && isCorrect"
        [class.ko]="checked && !isCorrect"
      >
        <button
          type="button"
          class="show-evidence"
          (click)="evidenceOpen = true"
        >
          ☷ Ver evidencias
        </button>
        <div class="lesson-feedback" role="status">
          <ng-container *ngIf="checked && mode === 'playing'">
            <strong>{{
              isCorrect ? "¡Muy bien!" : "Casi. Mira la respuesta marcada."
            }}</strong>
            <span>{{ questions[step].retroalimentacion[prefs.lang()] }}</span>
          </ng-container>
        </div>
        <button
          *ngIf="mode === 'intro'"
          type="button"
          class="lesson-btn"
          (click)="begin()"
        >
          Continuar
        </button>
        <button
          *ngIf="mode === 'playing' && !checked"
          type="button"
          class="lesson-btn"
          [disabled]="selected === null"
          (click)="check()"
        >
          Comprobar
        </button>
        <button
          *ngIf="mode === 'playing' && checked"
          type="button"
          class="lesson-btn"
          (click)="next()"
        >
          {{ step === 11 ? "Ver resultados" : "Continuar" }}
        </button>
        <button
          *ngIf="mode === 'done'"
          type="button"
          class="lesson-btn"
          (click)="restart()"
        >
          Repetir aventura
        </button>
      </footer>
      <div *ngIf="mode === 'resume'" class="resume-overlay">
        <div
          class="resume-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-title"
        >
          <app-chat-message [line]="resumeLine"></app-chat-message>
          <h2 id="resume-title">
            {{
              answers.length >= questions.length
                ? "Aventura completada"
                : "Investigación empezada"
            }}
          </h2>
          <p>
            {{ answers.length }} de {{ questions.length }} preguntas
            respondidas. Si empiezas de nuevo, se borrará este progreso.
          </p>
          <button type="button" class="resume-main" (click)="continueSaved()">
            {{
              answers.length >= questions.length
                ? "Ver mis respuestas"
                : "Continuar"
            }}
          </button>
          <button type="button" class="resume-second" (click)="restart()">
            Empezar de nuevo
          </button>
        </div>
      </div>
    </section>
  `,
})
export class AdventurePage implements OnChanges {
  @Input({ required: true }) id = "plazas";
  @Output() exit = new EventEmitter<void>();
  @ViewChild("chatScroll") chatScroll?: ElementRef<HTMLElement>;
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
  get evidence() {
    const q = this.questions[Math.min(this.step, this.questions.length - 1)];
    return q ? this.data.evidence(this.id, q.caso_id) : [];
  }
  // El texto puede empezar por "Ane:" o "Mikel:"; si no, manda el campo personaje.
  private questionLine(q: Question): ChatLine {
    const text = q.pregunta[this.prefs.lang()];
    const m = /^(Ane|Mikel):\s*/.exec(text);
    return {
      speaker: m ? (m[1].toLowerCase() as "ane" | "mikel") : q.personaje,
      text: m ? text.slice(m[0].length) : text,
    };
  }
  get current() {
    return this.questionLine(this.questions[this.step]) as {
      speaker: "ane" | "mikel";
      text: string;
    };
  }
  // Conversación ya contestada: se reconstruye a partir de las respuestas, en el idioma activo.
  get history(): ChatLine[] {
    const lang = this.prefs.lang();
    const lines = [...this.narrative.introduction(this.id, lang)];
    this.questions.slice(0, this.step).forEach((q, i) => {
      const a = this.answers[i];
      lines.push(this.questionLine(q));
      lines.push({
        speaker: "student",
        kind: "answer",
        text: (a === q.respuesta ? "✓ " : "✗ ") + q.opciones[lang][a],
      });
      lines.push({
        speaker: i % 2 === 0 ? "ane" : "mikel",
        kind: "feedback",
        text: q.retroalimentacion[lang],
      });
    });
    return lines;
  }
  byIndex(i: number) {
    return i;
  }
  get resumeLine(): ChatLine {
    return {
      speaker: "ane",
      text: "¿Quieres continuar donde lo dejaste o empezar de nuevo?",
    };
  }
  get isCorrect() {
    return this.selected === this.questions[this.step]?.respuesta;
  }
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

  ngOnChanges(_: SimpleChanges) {
    this.selected = null;
    this.checked = false;
    this.evidenceOpen = false;
    const saved = this.progress.get(this.id, this.prefs.grade());
    this.answers = [...(saved?.answers || [])];
    this.questions = saved
      ? this.data.byIds(this.id, this.prefs.grade(), saved.ids)
      : this.data.pick(this.id, this.prefs.grade());
    this.step = this.answers.length;
    this.mode = this.step ? "resume" : "intro";
  }
  begin() {
    this.mode = "playing";
    this.scrollDown();
  }
  continueSaved() {
    this.mode = this.step >= this.questions.length ? "done" : "playing";
    this.scrollDown();
  }
  order(): number[] {
    const n = this.questions[this.step]?.opciones.es.length || 0;
    const shift =
      (this.step * 2 + this.prefs.grade() + this.id.length) % (n || 1);
    return Array.from({ length: n }, (_, i) => (i + shift) % n);
  }
  chooseAnswer(i: number) {
    if (this.mode !== "playing" || this.checked) return;
    this.selected = i;
  }
  // La respuesta se guarda al comprobar: ya no se puede cambiar.
  check() {
    if (this.selected === null || this.checked || this.mode !== "playing")
      return;
    this.checked = true;
    this.answers.push(this.selected);
    this.progress.save(
      this.id,
      this.prefs.grade(),
      this.questions.map((x) => x.id),
      this.answers,
    );
    this.scrollDown();
  }
  next() {
    if (!this.checked) return;
    this.step = this.answers.length;
    this.selected = null;
    this.checked = false;
    if (this.step >= this.questions.length) this.mode = "done";
    this.scrollDown();
  }
  score(a: number, b: number) {
    return this.answers
      .slice(a, b)
      .filter((v, i) => v === this.questions[a + i].respuesta).length;
  }
  total() {
    return this.score(0, 12);
  }
  restart() {
    this.progress.clear(this.id, this.prefs.grade());
    this.questions = this.data.pick(this.id, this.prefs.grade());
    this.answers = [];
    this.step = 0;
    this.selected = null;
    this.checked = false;
    this.mode = "intro";
    this.scrollDown();
  }
  private scrollDown() {
    setTimeout(() => {
      const el = this.chatScroll?.nativeElement;
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, 50);
  }
}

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
  template: `
    <section class="investigation-screen">
      <header class="investigation-top">
        <div class="investigation-title">
          <strong>{{ data.title(id, prefs.lang()) }}</strong
          ><span>{{ prefs.grade() }}.º ESO</span>
        </div>
        <div
          class="investigation-progress"
          aria-label="Progreso de la aventura"
        >
          <div class="progress-meta">
            <strong>Progreso de la aventura</strong
            ><span>{{ step < 12 ? step + 1 : 12 }}/12</span>
          </div>
          <div class="phase-track">
            <div
              *ngFor="let phase of phases"
              class="phase-node"
              [class.active]="phaseAt(phase.start)"
              [class.completed]="step > phase.end"
            >
              <span class="phase-dot"></span><small>{{ phase.name }}</small>
            </div>
          </div>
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
          class="investigation-chat"
          #chatScroll
          role="region"
          aria-label="Conversación"
          tabindex="0"
        >
          <ng-container *ngIf="mode === 'resume'; else chatContent">
            <div class="resume-card">
              <h2>Investigación empezada</h2>
              <p>
                {{ answers.length }} de {{ questions.length }} preguntas
                respondidas.
              </p>
              <button class="primary" (click)="continueSaved()">
                Continuar
              </button>
              <button class="secondary" (click)="restart()">
                Empezar de nuevo
              </button>
            </div>
          </ng-container>
          <ng-template #chatContent>
            <app-chat-message
              *ngFor="let line of lines"
              [line]="line"
            ></app-chat-message>
            <button *ngIf="mode === 'intro'" class="primary" (click)="begin()">
              Empezar investigación →
            </button>
            <article
              *ngIf="mode === 'playing' && step < questions.length"
              class="investigation-question"
            >
              <h2>{{ questions[step].pregunta[prefs.lang()] }}</h2>
              <div class="investigation-choices">
                <button
                  *ngFor="let i of order(); let j = index"
                  type="button"
                  [class.chosen]="pendingAnswer === i"
                  [disabled]="pendingAnswer !== null"
                  (click)="chooseAnswer(i)"
                >
                  <span class="choice-letter">{{ letters[j] }}</span
                  >{{ questions[step].opciones[prefs.lang()][i] }}
                </button>
              </div>
              <div
                *ngIf="pendingAnswer !== null"
                class="investigation-feedback"
                role="status"
              >
                {{
                  pendingAnswer === questions[step].respuesta
                    ? "Correcto. "
                    : "Respuesta registrada. "
                }}
                {{ questions[step].retroalimentacion[prefs.lang()] }}
              </div>
            </article>
            <article *ngIf="mode === 'done'" class="result-card">
              <h2>¡Investigación completada!</h2>
              <p>Aciertos: {{ total() }}/{{ questions.length }}</p>
              <p>
                Diagnóstico {{ score(0, 3) }}/3 · Investigación
                {{ score(3, 9) }}/6 · Transferencia {{ score(9, 12) }}/3
              </p>
              <button class="primary" (click)="restart()">
                Repetir aventura
              </button>
            </article>
          </ng-template>
        </div>
      </div>
      <footer class="investigation-actions">
        <button
          type="button"
          class="show-evidence"
          (click)="evidenceOpen = true"
        >
          ☷ Ver evidencias
        </button>
        <button
          *ngIf="mode === 'playing'"
          type="button"
          class="next-challenge"
          [disabled]="pendingAnswer === null"
          (click)="next()"
        >
          {{ step === 11 ? "Ver resultados" : "Siguiente reto" }} →
        </button>
      </footer>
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
  lines: ChatLine[] = [];
  evidenceOpen = false;
  pendingAnswer: number | null = null;
  readonly letters = ["A", "B", "C", "D"];
  readonly phases = [
    { name: "Diagnóstico", start: 0, end: 2 },
    { name: "Investigación", start: 3, end: 7 },
    { name: "Decisión", start: 8, end: 8 },
    { name: "Transferencia", start: 9, end: 11 },
    { name: "Resultados", start: 12, end: 12 },
  ];
  phaseAt(start: number) {
    return this.step >= start;
  }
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
  get phase() {
    return this.step < 3
      ? "Diagnóstico"
      : this.step < 9
        ? "Investigación"
        : "Transferencia";
  }

  ngOnChanges(_: SimpleChanges) {
    this.pendingAnswer = null;
    this.evidenceOpen = false;
    const saved = this.progress.get(this.id, this.prefs.grade());
    this.answers = [...(saved?.answers || [])];
    this.questions = saved
      ? this.data.byIds(this.id, this.prefs.grade(), saved.ids)
      : this.data.pick(this.id, this.prefs.grade());
    this.step = this.answers.length;
    this.mode = this.step ? "resume" : "intro";
    this.lines = this.narrative.introduction(this.id, this.prefs.lang());
  }
  begin() {
    this.mode = "playing";
    this.lines.push(this.narrative.beforeQuestion(0, this.prefs.lang()));
    this.scrollDown();
  }
  continueSaved() {
    this.rebuildHistory();
    this.mode = this.step >= this.questions.length ? "done" : "playing";
    this.scrollDown();
  }
  private rebuildHistory() {
    this.lines = this.narrative.introduction(this.id, this.prefs.lang());
    this.answers.forEach((a, i) => {
      this.lines.push(this.narrative.beforeQuestion(i, this.prefs.lang()));
      this.lines.push(this.questionLine(this.questions[i]));
      this.lines.push({
        speaker: "student",
        kind: "answer",
        text: this.questions[i].opciones[this.prefs.lang()][a],
      });
      this.lines.push({
        ...this.narrative.afterAnswer(i, this.prefs.lang()),
        text: this.questions[i].retroalimentacion[this.prefs.lang()],
      });
    });
    if (this.step < this.questions.length)
      this.lines.push(
        this.narrative.beforeQuestion(this.step, this.prefs.lang()),
      );
  }
  order(): number[] {
    const n = this.questions[this.step]?.opciones.es.length || 0;
    const shift =
      (this.step * 2 + this.prefs.grade() + this.id.length) % (n || 1);
    return Array.from({ length: n }, (_, i) => (i + shift) % n);
  }
  chooseAnswer(i: number) {
    if (
      this.mode !== "playing" ||
      this.pendingAnswer !== null ||
      this.step >= this.questions.length
    )
      return;
    const q = this.questions[this.step];
    if (!Number.isInteger(i) || i < 0 || i >= q.opciones.es.length) return;
    this.pendingAnswer = i;
    this.scrollDown();
  }
  next() {
    if (this.pendingAnswer === null || this.mode !== "playing") return;
    const i = this.pendingAnswer;
    const q = this.questions[this.step];
    this.lines.push(this.questionLine(q));
    this.lines.push({
      speaker: "student",
      kind: "answer",
      text: q.opciones[this.prefs.lang()][i],
    });
    this.lines.push({
      ...this.narrative.afterAnswer(this.step, this.prefs.lang()),
      text: q.retroalimentacion[this.prefs.lang()],
    });
    this.answers.push(i);
    this.step++;
    this.pendingAnswer = null;
    this.progress.save(
      this.id,
      this.prefs.grade(),
      this.questions.map((x) => x.id),
      this.answers,
    );
    if (this.step >= this.questions.length) this.mode = "done";
    else
      this.lines.push(
        this.narrative.beforeQuestion(this.step, this.prefs.lang()),
      );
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
    this.pendingAnswer = null;
    this.lines = this.narrative.introduction(this.id, this.prefs.lang());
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

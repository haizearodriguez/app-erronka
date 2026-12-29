import { NgFor } from "@angular/common";
import { Component } from "@angular/core";
@Component({
  selector: "app-how",
  standalone: true,
  imports: [NgFor],
  template: `
    <section class="page pdf-how" aria-label="Cómo funciona ERRONKA">
      <img
        class="how-illustration"
        src="assets/images/persona-gato.webp"
        alt="Ilustración de una joven sentada junto a un gato"
      />
      <ol class="pdf-steps">
        <li *ngFor="let step of steps; let i = index">
          <span class="step-number">Paso 0{{ i + 1 }}</span><strong>{{ step }}</strong>
        </li>
      </ol>
    </section>
  `,
})
export class HowPage {
  readonly steps = [
    "Elige tu curso en la portada",
    "Selecciona una aventura",
    "Investiga 12 preguntas: diagnóstico, retos y transferencia",
    "Consulta los datos y toma una decisión ciudadana",
    'Revisa tus resultados en "Progreso"',
  ];
}

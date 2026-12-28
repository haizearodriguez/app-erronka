import { Component } from "@angular/core";
@Component({
  selector: "app-how",
  standalone: true,
  template: `
    <section class="page pdf-how" aria-label="Cómo funciona ERRONKA">
      <img
        class="how-illustration"
        src="assets/images/persona-gato.webp"
        alt="Ilustración de una joven sentada junto a un gato"
      />
      <ol class="pdf-steps">
        <li>
          <span class="step-number">Paso 01</span
          ><strong>Elige tu curso en la portada</strong>
        </li>
        <li>
          <span class="step-number">Paso 02</span
          ><strong>Selecciona una aventura</strong>
        </li>
        <li>
          <span class="step-number">Paso 03</span
          ><strong
            >Investiga 12 preguntas: diagnóstico, retos y transferencia</strong
          >
        </li>
        <li>
          <span class="step-number">Paso 04</span
          ><strong>Consulta los datos y toma una decisión ciudadana</strong>
        </li>
        <li>
          <span class="step-number">Paso 05</span
          ><strong>Revisa tus resultados en "Progreso"</strong>
        </li>
      </ol>
    </section>
  `,
})
export class HowPage {}

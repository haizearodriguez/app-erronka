import { Component } from "@angular/core";
@Component({
  selector: "app-how",
  standalone: true,
  template: `<section class="page">
    <p class="eyebrow">GUÍA</p>
    <ol class="steps">
      <li>Elige tu curso en la portada.</li>
      <li>Selecciona una aventura.</li>
      <li>Investiga 12 preguntas: diagnóstico, retos y transferencia.</li>
      <li>Consulta los datos y toma una decisión ciudadana.</li>
      <li>Revisa tus resultados en Mi progreso.</li>
    </ol>
    <p>El progreso se guarda únicamente en este navegador.</p>
  </section>`,
})
export class HowPage {}

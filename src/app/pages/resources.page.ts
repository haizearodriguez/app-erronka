import { Component, inject } from "@angular/core";
import { NgFor } from "@angular/common";
import { AdventureService } from "../services/adventure.service";
@Component({
  selector: "app-resources",
  standalone: true,
  imports: [NgFor],
  template: `<section class="page">
    <p class="eyebrow">TRANSPARENCIA</p>
    <p>
      Las aventuras utilizan datos abiertos. Puedes consultar las fuentes
      originales:
    </p>
    <div class="progress-grid">
      <article class="progress-card" *ngFor="let id of data.ids">
        <h2>{{ data.title(id, "es") }}</h2>
        <p>{{ data.sources[id][0] }}</p>
        <a
          [href]="data.sources[id][1]"
          target="_blank"
          rel="noopener noreferrer"
          >Consultar fuente original ↗</a
        >
      </article>
    </div>
    <p>
      Los conjuntos de datos deben contrastarse antes de utilizar sus cifras
      para evaluación.
    </p>
  </section>`,
})
export class ResourcesPage {
  data = inject(AdventureService);
}

import { Component, inject } from "@angular/core";
import { NgFor } from "@angular/common";
import { AdventureService } from "../services/adventure.service";
@Component({
  selector: "app-resources",
  standalone: true,
  imports: [NgFor],
  template: ` <section class="page">
    <p class="eyebrow">TRANSPARENCIA</p>
    <h1>Fuentes de datos</h1>
    <p>
      Estas son las fichas oficiales de los conjuntos utilizados como
      referencia. Las preguntas emplean una selección educativa de los datos;
      consulta el periodo y las unidades del conjunto original antes de
      interpretar cifras.
    </p>
    <div class="progress-grid">
      <article class="progress-card" *ngFor="let id of data.ids">
        <h2>{{ data.title(id, "es") }}</h2>
        <p>{{ data.sources[id][0] }}</p>
        <a
          [href]="data.sources[id][1]"
          target="_blank"
          rel="noopener noreferrer"
          >Consultar ficha oficial ↗</a
        >
      </article>
    </div>
    <p>
      La existencia de una ficha oficial no implica que todas las cifras de los
      bancos estén contrastadas individualmente.
    </p>
  </section>`,
})
export class ResourcesPage {
  readonly data = inject(AdventureService);
}

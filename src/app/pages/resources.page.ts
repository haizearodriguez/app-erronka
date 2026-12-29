import { Component, inject } from "@angular/core";
import { NgFor, NgIf } from "@angular/common";
import { AdventureService } from "../services/adventure.service";

@Component({
  selector: "app-resources",
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <section class="page pdf-resources" aria-label="Fuentes de datos">
      <img
        class="resources-plant"
        src="assets/images/planta-colgante.webp"
        alt=""
        aria-hidden="true"
      />
      <img
        class="resources-flowers"
        src="assets/images/jarron-flores.webp"
        alt=""
        aria-hidden="true"
      />
      <div class="resources-grid">
        <article
          *ngFor="let card of cards; let first = first"
          class="resource-card resource-{{ card.id }}"
        >
          <h1 *ngIf="first">{{ card.title[0] }}<br />{{ card.title[1] }}</h1>
          <h2 *ngIf="!first">{{ card.title[0] }}<br />{{ card.title[1] }}</h2>
          <p>{{ card.owner }}</p>
          <a
            [href]="data.sources[card.id][1]"
            target="_blank"
            rel="noopener noreferrer"
            [attr.aria-label]="card.label"
            >↗</a
          >
        </article>
      </div>
    </section>
  `,
})
export class ResourcesPage {
  readonly data = inject(AdventureService);
  readonly cards = [
    { id: "plazas", title: ["El misterio", "de las plazas"], owner: "Ayuntamiento de Vitoria-Gasteiz",
      label: "Consultar la fuente del misterio de las plazas" },
    { id: "aire", title: ["El aire bajo", "la lupa"], owner: "Gobierno Vasco",
      label: "Consultar la fuente de calidad del aire" },
    { id: "trafico", title: ["El enigma", "de la GI-40"], owner: "Gobierno Vasco",
      label: "Consultar la fuente de tráfico GI-40" },
    { id: "juventud", title: ["El mapa del", "ocio juvenil"], owner: "Observatorio Vasco de la Juventud",
      label: "Consultar la fuente de ocio juvenil" },
  ];
}

import { Component, inject } from "@angular/core";
import { NgFor } from "@angular/common";
import { AdventureService } from "../services/adventure.service";

@Component({
  selector: "app-resources",
  standalone: true,
  imports: [NgFor],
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
        <article class="resource-card resource-plazas">
          <h1>El misterio<br />de las plazas</h1>
          <p>Ayuntamiento de<br />Vitoria-Gasteiz</p>
          <a
            [href]="data.sources['plazas'][1]"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Consultar la fuente del misterio de las plazas"
            >↗</a
          >
        </article>
        <article class="resource-card resource-aire">
          <h2>El aire bajo<br />la lupa</h2>
          <p>Gobierno Vasco</p>
          <a
            [href]="data.sources['aire'][1]"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Consultar la fuente de calidad del aire"
            >↗</a
          >
        </article>
        <article class="resource-card resource-trafico">
          <h2>El enigma<br />de la GI-40</h2>
          <p>Gobierno Vasco</p>
          <a
            [href]="data.sources['trafico'][1]"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Consultar la fuente de tráfico GI-40"
            >↗</a
          >
        </article>
        <article class="resource-card resource-juventud">
          <h2>El mapa del<br />ocio juvenil</h2>
          <p>Observatorio Vasco de la Juventud</p>
          <a
            [href]="data.sources['juventud'][1]"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Consultar la fuente de ocio juvenil"
            >↗</a
          >
        </article>
      </div>
    </section>
  `,
})
export class ResourcesPage {
  readonly data = inject(AdventureService);
}

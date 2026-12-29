
import { Component, inject } from "@angular/core";
import { NgFor, NgIf } from "@angular/common";
import { AdventureService } from "../services/adventure.service";
import { I18nService } from "../services/i18n.service";

@Component({
  selector: "app-resources",
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <section class="page pdf-resources" [attr.aria-label]="i18n.t('resourcesLabel')">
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
          <h1 *ngIf="first">
            {{ i18n.t(card.title[0]) }}<br />
            {{ i18n.t(card.title[1]) }}
          </h1>

          <h2 *ngIf="!first">
            {{ i18n.t(card.title[0]) }}<br />
            {{ i18n.t(card.title[1]) }}
          </h2>

          <p>{{ i18n.t(card.owner) }}</p>

          <a
            [href]="data.sources[card.id][1]"
            target="_blank"
            rel="noopener noreferrer"
            [attr.aria-label]="i18n.t(card.label)"
          >↗</a>
        </article>
      </div>
    </section>
  `,
})
export class ResourcesPage {
  readonly data = inject(AdventureService);
  readonly i18n = inject(I18nService);

  readonly cards = [
    {
      id: "plazas",
      title: ["plazasTitle1", "plazasTitle2"],
      owner: "plazasOwner",
      label: "sourcePlazas",
    },
    {
      id: "aire",
      title: ["aireTitle1", "aireTitle2"],
      owner: "governmentOwner",
      label: "sourceAire",
    },
    {
      id: "trafico",
      title: ["traficoTitle1", "traficoTitle2"],
      owner: "governmentOwner",
      label: "sourceTrafico",
    },
    {
      id: "juventud",
      title: ["youthTitle1", "youthTitle2"],
      owner: "youthOwner",
      label: "sourceJuventud",
    },
  ];
}

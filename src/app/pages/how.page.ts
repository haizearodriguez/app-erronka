import { NgFor } from "@angular/common";
import { Component, inject } from "@angular/core";
import { I18nService } from "../services/i18n.service";
@Component({
  selector: "app-how",
  standalone: true,
  imports: [NgFor],
  template: `
    <section class="page pdf-how" [attr.aria-label]="i18n.t('howLabel')">
      <img
        class="how-illustration"
        src="assets/images/persona-gato.webp"
        alt="Ilustración de una joven sentada junto a un gato"
      />
      <ol class="pdf-steps">
        <li *ngFor="let step of steps; let i = index">
          <span class="step-number">{{ i18n.t('step') }} 0{{ i + 1 }}</span><strong>{{ step }}</strong>
        </li>
      </ol>
    </section>
  `,
})
export class HowPage {
  readonly i18n = inject(I18nService);
  get steps() { return [1,2,3,4,5].map(n => this.i18n.t(`step${n}`)); }
}

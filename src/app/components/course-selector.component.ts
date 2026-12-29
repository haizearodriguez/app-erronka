
import { Component, inject } from "@angular/core";
import { NgFor } from "@angular/common";
import { PreferencesService } from "../services/preferences.service";
import { I18nService } from "../services/i18n.service";


@Component({
  selector: "app-course-selector",
  standalone: true,
  imports: [NgFor],
  template: `
    <div class="course-selector-card">

      <div class="course-tabs">
        <button
          *ngFor="let g of courses"
          [class.selected]="prefs.grade() === g"
          [attr.aria-pressed]="prefs.grade() === g"
          (click)="prefs.setGrade(g)"
        >
          {{ g }} {{ i18n.t('educationLevel') }}
        </button>
      </div>
    </div>
  `,
})
export class CourseSelectorComponent {
  prefs = inject(PreferencesService);

  courses = [1, 2, 3, 4];
  readonly i18n = inject(I18nService);
}

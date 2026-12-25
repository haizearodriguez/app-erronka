import { Component, inject } from "@angular/core";
import { NgFor } from "@angular/common";
import { PreferencesService } from "../services/preferences.service";
import { AdventureService } from "../services/adventure.service";
@Component({
  selector: "app-course-selector",
  standalone: true,
  imports: [NgFor],
  template: `<div class="course-selector">
    <div class="course-options">
      <button
        *ngFor="let g of courses"
        [class.selected]="prefs.grade() === g"
        [attr.aria-pressed]="prefs.grade() === g"
        (click)="prefs.setGrade(g)"
      >
        {{ g }}.º ESO
      </button>
    </div>
    <span
      >{{ data.ids.length }}
      {{
        data.ids.length === 1 ? "aventura disponible" : "aventuras disponibles"
      }}</span
    >
  </div>`,
})
export class CourseSelectorComponent {
  prefs = inject(PreferencesService);
  data = inject(AdventureService);
  courses = [1, 2, 3, 4];
}

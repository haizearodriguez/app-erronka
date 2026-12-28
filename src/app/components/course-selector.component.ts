
import { Component, inject } from "@angular/core";
import { NgFor } from "@angular/common";
import { PreferencesService } from "../services/preferences.service";
import { AdventureService } from "../services/adventure.service";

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
          {{ g }}º ESO
        </button>
      </div>
    </div>
  `,
})
export class CourseSelectorComponent {
  prefs = inject(PreferencesService);
  data = inject(AdventureService);

  courses = [1, 2, 3, 4];

  get adventureCount(): number {
    return Array.isArray(this.data.ids)
      ? this.data.ids.length
      : 0;
  }
}

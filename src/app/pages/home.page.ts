import { Component, EventEmitter, Output, inject } from '@angular/core';
import { NgFor, NgClass } from '@angular/common';
import { CourseSelectorComponent } from '../components/course-selector.component';
import { AdventureService } from '../services/adventure.service';
import { PreferencesService } from '../services/preferences.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [NgFor, NgClass, CourseSelectorComponent],
  template: `
    <section class="home-layout pdf-home" aria-labelledby="home-title">
      <div class="home-intro">
        <img class="home-illustration"
          src="assets/images/estudiantes-inicio.webp"
          alt="Tres jóvenes estudiantes colaborando" />
        <p id="home-title" class="home-intro-copy">
          Resuelve un misterio con datos abiertos de Euskadi,
          desarrolla tus competencias y toma una decisión con evidencias.
        </p>
      </div>

      <div class="home-catalog" id="catalogo">
        <div class="adventure-panel">
          <app-course-selector></app-course-selector>
          <div class="cards">
            <button class="card immersive-card" type="button"
              *ngFor="let id of data.ids" (click)="select.emit(id)">
              <div class="immersive-art" [ngClass]="'art-' + id" aria-hidden="true">
              </div>
              <div class="immersive-content">
                <small>{{ labels[id] }}</small>
                <h2>{{ data.title(id, prefs.lang()) }}</h2>
                <p>{{ data.subtitles[id] }}</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HomePage {
  readonly data = inject(AdventureService);
  readonly prefs = inject(PreferencesService);
  @Output() select = new EventEmitter<string>();

  // Conservamos los identificadores y la navegación originales de las cuatro aventuras.
  readonly icons: Record<string, string> = {
    plazas: '▥', aire: '☁', trafico: '↝', juventud: '◆'
  };
  readonly labels: Record<string, string> = {
    plazas: 'CENTROS CÍVICOS',
    aire: 'CALIDAD DEL AIRE',
    trafico: 'TRÁFICO GI-40',
    juventud: 'OCIO Y CULTURA'
  };
}

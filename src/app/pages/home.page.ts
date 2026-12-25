import {
  Component,
  EventEmitter,
  Output,
  inject
} from '@angular/core';

import { NgFor, NgClass } from '@angular/common';

import { CourseSelectorComponent } from '../components/course-selector.component';
import { AdventureService } from '../services/adventure.service';
import { PreferencesService } from '../services/preferences.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    NgFor,
    NgClass,
    CourseSelectorComponent
  ],

  template: `
    <section
      class="home-layout"
      aria-labelledby="home-title">

      <!-- PRESENTACIÓN -->

      <div class="home-intro">

        <h1 id="home-title">
          AVENTURAS
        </h1>

        <p>
          Resuelve un misterio con datos abiertos de Euskadi,
          desarrolla tus competencias y toma una decisión
          con evidencias.
        </p>

      </div>

      <!-- CATÁLOGO -->

      <div
        class="home-catalog"
        id="catalogo">

        <app-course-selector></app-course-selector>

        <div class="cards">

          <button
            class="card immersive-card"
            type="button"
            *ngFor="let id of data.ids"
            (click)="select.emit(id)">

            <!-- ILUSTRACIÓN -->

            <div
              class="immersive-art"
              [ngClass]="'art-' + id">

              <span aria-hidden="true">
                {{ icons[id] }}
              </span>

            </div>

            <!-- CONTENIDO -->

            <div class="immersive-content">

              <small>
                {{ labels[id] }}
              </small>

              <h2>
                {{ data.title(id, prefs.lang()) }}
              </h2>

              <p>
                {{ data.subtitles[id] }}
              </p>

              <span class="immersive-action">
                Explorar
                <span aria-hidden="true">→</span>
              </span>

            </div>

          </button>

        </div>

      </div>

    </section>
  `
})
export class HomePage {

  readonly data = inject(AdventureService);
  readonly prefs = inject(PreferencesService);

  @Output() select = new EventEmitter<string>();

  readonly icons: Record<string, string> = {
    plazas: '▥',
    aire: '☁',
    trafico: '↝',
    juventud: '✦'
  };

  readonly labels: Record<string, string> = {
    plazas: 'CENTROS CÍVICOS',
    aire: 'CALIDAD DEL AIRE',
    trafico: 'TRÁFICO GI-40',
    juventud: 'OCIO Y CULTURA'
  };
}
import { Component, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import {
  IonApp,
  IonContent
} from '@ionic/angular/standalone';

import { SiteHeaderComponent } from './components/site-header.component';

import { HomePage } from './pages/home.page';
import { AdventurePage } from './pages/adventure.page';
import { ProgressPage } from './pages/progress.page';
import { ResourcesPage } from './pages/resources.page';
import { HowPage } from './pages/how.page';

import { Page, Save } from './models/adventure.model';
import { PreferencesService } from './services/preferences.service';

@Component({
  selector: 'app-root',
  standalone: true,

  imports: [
    IonApp,
    IonContent,
    NgIf,
    SiteHeaderComponent,
    HomePage,
    AdventurePage,
    ProgressPage,
    ResourcesPage,
    HowPage
  ],

  template: `
    <ion-app>

      <!-- HEADER FIJO -->

      <div class="site-header-wrapper">
        <app-site-header
          (go)="navigate($event)">
        </app-site-header>
      </div>

      <!-- CONTENIDO DESPLAZABLE -->

      <ion-content>

        <div class="site">

          <main>

            <!-- INICIO / CATÁLOGO -->

            <app-home
              *ngIf="page() === 'home'"
              (select)="choose($event)">
            </app-home>

            <!-- AVENTURA -->

            <app-adventure
              *ngIf="page() === 'adventure'"
              [id]="selected"
              (exit)="navigate('home')">
            </app-adventure>

            <!-- PROGRESO -->

            <app-progress
              *ngIf="page() === 'progress'"
              (resume)="resume($event)">
            </app-progress>

            <!-- RECURSOS -->

            <app-resources
              *ngIf="page() === 'resources'">
            </app-resources>

            <!-- CÓMO FUNCIONA -->

            <app-how
              *ngIf="page() === 'how'">
            </app-how>

          </main>

          <footer>
            ERRONKA · Aprender con datos abiertos 2026
          </footer>

        </div>

      </ion-content>

    </ion-app>
  `
})
export class AppComponent {

  page = signal<Page>('home');

  selected = 'plazas';

  constructor(
    private prefs: PreferencesService
  ) {}

  navigate(page: Page): void {
    this.page.set(page);
  }

  choose(id: string): void {
    this.selected = id;
    this.page.set('adventure');
  }

  resume(save: Save): void {
    this.prefs.setGrade(save.grade);
    this.choose(save.id);
  }
}
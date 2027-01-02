import { Component, signal } from '@angular/core';
import { NgIf } from '@angular/common';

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
    NgIf,
    SiteHeaderComponent,
    HomePage,
    AdventurePage,
    ProgressPage,
    ResourcesPage,
    HowPage
  ],

  /*
   * Keep the application shell in the normal document flow.
   * The AI dialog is rendered by ProgressPage and uses position: fixed.
   * Removing ion-content here prevents Ionic's internal scroll container
   * from clipping that fixed backdrop below the site header.
   */
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      overflow: visible;
    }

    .app-root-shell {
      display: block;
      min-height: 100vh;
      overflow: visible;
      position: relative;
    }

    .app-main {
      display: block;
      min-height: 0;
      overflow: visible;
    }
  `],

  template: `
    <div class="app-root-shell">

      <div class="site-header-wrapper">
        <app-site-header
          (go)="navigate($event)">
        </app-site-header>
      </div>

      <div class="app-main">
        <div class="site">

          <main>

            <app-home
              *ngIf="page() === 'home'"
              (select)="choose($event)">
            </app-home>

            <app-adventure
              *ngIf="page() === 'adventure'"
              [id]="selected"
              (exit)="navigate('home')">
            </app-adventure>

            <app-progress
              *ngIf="page() === 'progress'"
              (resume)="resume($event)">
            </app-progress>

            <app-resources
              *ngIf="page() === 'resources'">
            </app-resources>

            <app-how
              *ngIf="page() === 'how'">
            </app-how>

          </main>

          <footer>
            ERRONKA · Open Data Euskadi 2026
          </footer>

        </div>
      </div>

    </div>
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

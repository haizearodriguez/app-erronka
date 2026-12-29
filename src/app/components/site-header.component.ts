import {
  Component,
  EventEmitter,
  Output,
  inject
} from '@angular/core';

import { NgFor, NgIf } from '@angular/common';

import { PreferencesService } from '../services/preferences.service';
import { Page } from '../models/adventure.model';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [NgFor, NgIf],

  template: `
    <header class="header">

      <!-- FILA SUPERIOR -->

      <div class="header-top">

        <!-- MENÚ HAMBURGUESA (MÓVIL) -->

        <button
          class="mobile-menu-button"
          type="button"
          [attr.aria-expanded]="menuOpen"
          aria-controls="mobile-navigation"
          [attr.aria-label]="menuOpen ? 'Cerrar menú' : 'Abrir menú'"
          (click)="menuOpen = !menuOpen">
          {{ menuOpen ? '✕' : '☰' }}
        </button>

        <!-- LOGOTIPO -->

        <p
          class="logo">
          ERRONKA
        </p>

        <!-- IDIOMAS -->

        <div class="header-languages">

          <button
            type="button"
            [attr.aria-pressed]="prefs.lang() === 'eu'"
            (click)="prefs.setLang('eu')">
            EU
          </button>

          <span aria-hidden="true">|</span>

          <button
            type="button"
            [attr.aria-pressed]="prefs.lang() === 'es'"
            (click)="prefs.setLang('es')">
            ES
          </button>

        </div>

      </div>

      <!-- NAVEGACIÓN ESCRITORIO -->

      <nav
        class="desktop-nav"
        aria-label="Navegación principal">

        <button *ngFor="let link of links" type="button" (click)="navigate(link.page)">
          {{ link.label }}
        </button>

      </nav>

      <!-- NAVEGACIÓN MÓVIL -->

      <nav
        *ngIf="menuOpen"
        id="mobile-navigation"
        class="mobile-navigation"
        aria-label="Navegación móvil">

        <button *ngFor="let link of links" type="button" (click)="navigate(link.page)">
          {{ link.label }}
        </button>

      </nav>

    </header>
  `
})
export class SiteHeaderComponent {

  prefs = inject(PreferencesService);

  @Output() go = new EventEmitter<Page>();

  menuOpen = false;

  readonly links: { page: Page; label: string }[] = [
    { page: 'home', label: 'Inicio' },
    { page: 'progress', label: 'Progreso' },
    { page: 'resources', label: 'Recursos' },
    { page: 'how', label: 'Cómo funciona' },
  ];

  navigate(page: Page): void {
    this.menuOpen = false;
    this.go.emit(page);
  }
}
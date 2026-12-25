import {
  Component,
  EventEmitter,
  Output,
  inject
} from '@angular/core';

import { NgIf } from '@angular/common';

import { PreferencesService } from '../services/preferences.service';
import { Page } from '../models/adventure.model';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [NgIf],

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

        <button type="button" (click)="navigate('home')">
          Inicio
        </button>

        <button type="button" (click)="navigate('progress')">
          Progreso
        </button>

        <button type="button" (click)="navigate('resources')">
          Recursos
        </button>

        <button type="button" (click)="navigate('how')">
          Cómo funciona
        </button>

      </nav>

      <!-- NAVEGACIÓN MÓVIL -->

      <nav
        *ngIf="menuOpen"
        id="mobile-navigation"
        class="mobile-navigation"
        aria-label="Navegación móvil">

        <button type="button" (click)="navigate('home')">
          Inicio
        </button>

        <button type="button" (click)="navigate('progress')">
          Progreso
        </button>

        <button type="button" (click)="navigate('resources')">
          Recursos
        </button>

        <button type="button" (click)="navigate('how')">
          Cómo funciona
        </button>

      </nav>

    </header>
  `
})
export class SiteHeaderComponent {

  prefs = inject(PreferencesService);

  @Output() go = new EventEmitter<Page>();

  menuOpen = false;

  navigate(page: Page): void {
    this.menuOpen = false;
    this.go.emit(page);
  }
}
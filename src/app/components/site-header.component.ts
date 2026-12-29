import {
  Component,
  EventEmitter,
  Output,
  inject
} from '@angular/core';

import { NgFor, NgIf } from '@angular/common';

import { PreferencesService } from '../services/preferences.service';
import { Page } from '../models/adventure.model';
import { I18nService } from '../services/i18n.service';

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
          [attr.aria-label]="menuOpen ? i18n.t('closeMenu') : i18n.t('openMenu')"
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
        [attr.aria-label]="i18n.t('mainNav')">

        <button *ngFor="let link of links" type="button" (click)="navigate(link.page)">
          {{ link.label }}
        </button>

      </nav>

      <!-- NAVEGACIÓN MÓVIL -->

      <nav
        *ngIf="menuOpen"
        id="mobile-navigation"
        class="mobile-navigation"
        [attr.aria-label]="i18n.t('mobileNav')">

        <button *ngFor="let link of links" type="button" (click)="navigate(link.page)">
          {{ link.label }}
        </button>

      </nav>

    </header>
  `
})
export class SiteHeaderComponent {

  prefs = inject(PreferencesService);
  i18n = inject(I18nService);

  @Output() go = new EventEmitter<Page>();

  menuOpen = false;

  get links(): { page: Page; label: string }[] {
    return [
      { page: 'home', label: this.i18n.t('home') },
      { page: 'progress', label: this.i18n.t('progress') },
      { page: 'resources', label: this.i18n.t('resources') },
      { page: 'how', label: this.i18n.t('how') },
    ];
  }

  navigate(page: Page): void {
    this.menuOpen = false;
    this.go.emit(page);
  }
}
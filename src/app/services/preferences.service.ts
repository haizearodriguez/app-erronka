import { Injectable, signal } from "@angular/core";
import { Lang } from "../models/adventure.model";
@Injectable({ providedIn: "root" })
export class PreferencesService {
  lang = signal<Lang>("es");
  grade = signal(1);
  constructor() {
    try {
      const g = Number(localStorage.getItem("erronka-grade"));
      if ([1, 2, 3, 4].includes(g)) this.grade.set(g);
      const savedLang = localStorage.getItem("erronka-lang");
      if (savedLang === "eu" || savedLang === "es") this.lang.set(savedLang);
    } catch {}
    if (typeof document !== "undefined") document.documentElement.lang = this.lang();
  }
  setGrade(g: number) {
    if (![1, 2, 3, 4].includes(g)) return;
    this.grade.set(g);
    try {
      localStorage.setItem("erronka-grade", String(g));
    } catch {}
  }
  setLang(l: Lang) {
    this.lang.set(l);
    try { localStorage.setItem("erronka-lang", l); } catch {}
    if (typeof document !== "undefined") document.documentElement.lang = l;
  }
}

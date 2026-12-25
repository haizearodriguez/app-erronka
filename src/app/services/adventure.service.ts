import { Injectable } from "@angular/core";
import DATA from "../../assets/aventuras.json";
import { Story, Question } from "../models/adventure.model";
@Injectable({ providedIn: "root" })
export class AdventureService {
  data = DATA as unknown as Record<string, Record<string, Story>>;
  ids = Object.keys(this.data);
  titles: Record<string, [string, string]> = {
    plazas: ["El misterio de las plazas", "Plazen misterioa"],
    aire: ["El aire bajo la lupa", "Airea lupapean"],
    trafico: ["El enigma de la GI-40", "GI-40ko enigma"],
    juventud: ["El mapa del ocio juvenil", "Gazteen aisialdiaren mapa"],
  };
  subtitles: Record<string, string> = {
    plazas: "¿Por qué quedan plazas libres?",
    aire: "¿Cómo cambia el aire que respiramos?",
    trafico: "¿Cuándo circulan más vehículos?",
    juventud: "¿Cómo usamos nuestro tiempo libre?",
  };
  sources: Record<string, [string, string]> = {
    plazas: [
      "Ayuntamiento de Vitoria-Gasteiz",
      "https://opendata.euskadi.eus/catalogo/contenidos/ds_localizaciones/aabp107kaaaaaac4maaa/es_def/index.shtml",
    ],
    aire: [
      "Gobierno Vasco",
      "https://opendata.euskadi.eus/catalogo/-/calidad-aire-en-euskadi-2026/",
    ],
    trafico: [
      "Gobierno Vasco",
      "https://opendata.euskadi.eus/catalogo/-/datos-trafico-semanales-velocidad-2026/",
    ],
    juventud: [
      "Observatorio Vasco de la Juventud",
      "https://opendata.euskadi.eus/catalogo/-/indicadores-del-observatorio-vasco-de-la-juventud/",
    ],
  };
  evidence: Record<string, string[][]> = {
    plazas: [
      ["Solicitudes", "105.721"],
      ["Plazas ofertadas", "38.795"],
      ["Pagadas", "23.620"],
    ],
    aire: [
      ["PM10 · 21 junio", "29 µg/m³"],
      ["PM10 · 22 junio", "45 µg/m³"],
      ["PM10 · 23 junio", "56 µg/m³"],
    ],
    trafico: [
      ["Estación", "ETD 287 · GI-40"],
      ["Vehículos (muestra)", "29"],
      ["Velocidad (muestra)", "73,28 km/h"],
    ],
    juventud: [
      ["Cine", "66,4"],
      ["Conciertos", "57,4"],
      ["Museos", "40,8"],
      ["Unidad", "Pendiente de verificar"],
    ],
  };
  questions(id: string, g: number): Question[] {
    const s = this.data[id]?.[g];
    return s ? [...s.diagnostico, ...s.retos, ...s.transferencia] : [];
  }
  title(id: string, l: "es" | "eu") {
    return this.titles[id]?.[l === "es" ? 0 : 1] || id;
  }
}

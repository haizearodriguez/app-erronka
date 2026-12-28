export type Lang = "es" | "eu";
export type Page = "home" | "adventure" | "progress" | "resources" | "how";
export interface Question {
  id: string;
  fase: string;
  caso_id: string;
  personaje: "ane" | "mikel";
  retroalimentacion: Record<Lang, string>;
  competencia: string;
  pregunta: Record<Lang, string>;
  opciones: Record<Lang, string[]>;
  respuesta: number;
}
export interface Course {
  diagnostico: Question[];
  investigacion: Question[];
  transferencia: Question[];
  reglas_partida: {
    diagnostico: number;
    investigacion: number;
    transferencia: number;
    decision_ciudadana: string;
  };
}
export interface Bank {
  aventura: string;
  casos: Record<string, unknown>;
  cursos: Record<string, Course>;
}
export interface Save {
  id: string;
  grade: number;
  ids: string[];
  answers: number[];
  updated: string;
}

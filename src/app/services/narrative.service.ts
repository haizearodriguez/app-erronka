import { Injectable } from "@angular/core";
import { Lang } from "../models/adventure.model";
import { ChatLine } from "../models/chat.model";
@Injectable({ providedIn: "root" })
export class NarrativeService {
  private subjects: Record<string, [string, string]> = {
    plazas: [
      "las actividades de los centros cívicos",
      "gizarte-etxeetako jarduerak",
    ],
    aire: ["la calidad del aire", "airearen kalitatea"],
    trafico: ["el tráfico de la GI-40", "GI-40ko trafikoa"],
    juventud: ["el ocio juvenil", "gazteen aisialdia"],
  };
  introduction(id: string, lang: Lang): ChatLine[] {
    const topic = this.subjects[id]?.[lang === "es" ? 0 : 1] || id;
    return lang === "es"
      ? [
          {
            speaker: "ane",
            text: "¡Hola! Soy Ane. Tenemos un misterio que investigar.",
          },
          {
            speaker: "mikel",
            text: `Vamos a descubrir qué nos cuentan los datos sobre ${topic}.`,
          },
          {
            speaker: "ane",
            text: "Tú decides qué conclusiones podemos defender. Las evidencias están a tu disposición.",
          },
        ]
      : [
          {
            speaker: "ane",
            text: "Kaixo! Ane naiz. Misterio bat ikertuko dugu.",
          },
          {
            speaker: "mikel",
            text: `Azter dezagun zer dioten datuek honi buruz: ${topic}.`,
          },
          {
            speaker: "ane",
            text: "Zuk erabakiko duzu zer ondorio justifika ditzakegun. Ebidentziak kontsulta ditzakezu.",
          },
        ];
  }
  beforeQuestion(step: number, lang: Lang): ChatLine | null {
    const text =
      lang === "es"
        ? (
            {
              3: "Ya tenemos una primera pista. Pasemos a investigar los casos.",
              8: "Ahora toca tomar una decisión ciudadana basada en lo que sabemos.",
              9: "Vamos a aplicar lo aprendido a una situación diferente.",
            } as Record<number, string>
          )[step]
        : (
            {
              3: "Lehen arrastoa dugu. Azter ditzagun kasuak.",
              8: "Orain herritarren erabaki bat hartu behar dugu, ebidentzietan oinarrituta.",
              9: "Erabil dezagun ikasitakoa beste egoera batean.",
            } as Record<number, string>
          )[step];
    return text ? { speaker: step === 8 ? "ane" : "mikel", text } : null;
  }
  afterAnswer(step: number, lang: Lang): ChatLine | null {
    if (![2, 8, 11].includes(step)) return null;
    return {
      speaker: "ane",
      kind: "feedback",
      text:
        lang === "es"
          ? "Bien, hemos cerrado esta parte de la investigación."
          : "Ongi, ikerketaren atal hau amaitu dugu.",
    };
  }
}

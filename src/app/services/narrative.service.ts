import { Injectable, inject } from "@angular/core";
import { Lang } from "../models/adventure.model";
import { ChatLine } from "../models/chat.model";
import { I18nService } from "./i18n.service";

@Injectable({ providedIn: "root" })
export class NarrativeService {
  private readonly i18n = inject(I18nService);

  private readonly topicKeys: Record<string, string> = {
    plazas: "narrativeTopicPlazas",
    aire: "narrativeTopicAire",
    trafico: "narrativeTopicTrafico",
    juventud: "narrativeTopicJuventud",
  };

  introduction(id: string, lang: Lang): ChatLine[] {
    const topic = this.i18n.t(this.topicKeys[id] || id, lang);
    return [
      { speaker: "ane", text: this.i18n.t("narrativeHello", lang) },
      {
        speaker: "mikel",
        text: this.i18n.t("narrativeExplore", lang).replace("{topic}", topic),
      },
      { speaker: "ane", text: this.i18n.t("narrativeDecision", lang) },
    ];
  }

  beforeQuestion(step: number, lang: Lang): ChatLine | null {
    const keys: Record<number, string> = {
      3: "narrativeStep3",
      8: "narrativeStep8",
      9: "narrativeStep9",
    };
    const key = keys[step];
    if (!key) return null;
    return {
      speaker: step === 8 ? "ane" : "mikel",
      text: this.i18n.t(key, lang),
    };
  }

  afterAnswer(step: number, lang: Lang): ChatLine | null {
    if (![2, 8, 11].includes(step)) return null;
    return {
      speaker: "ane",
      kind: "feedback",
      text: this.i18n.t("narrativeAfterAnswer", lang),
    };
  }
}

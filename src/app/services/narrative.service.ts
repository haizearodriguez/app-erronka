import { ChatLine } from './../models/chat.model';
import { Injectable } from '@angular/core';
import { Lang } from '../models/adventure.model';

@Injectable({ providedIn: 'root' })
export class NarrativeService {
  private subjects: Record<string, [string, string]> = {
    plazas: ['las actividades de los centros cívicos', 'gizarte-etxeetako jarduerak'],
    aire: ['la calidad del aire', 'airearen kalitatea'],
    trafico: ['el tráfico de la GI-40', 'GI-40ko trafikoa'],
    juventud: ['el ocio juvenil', 'gazteen aisialdia']
  };

  introduction(id: string, lang: Lang): ChatLine[] {
    const topic = this.subjects[id]?.[lang === 'es' ? 0 : 1] || id;
    return lang === 'es' ? [
      { speaker: 'ane', text: '¡Hola! Soy Ane. Tenemos un misterio que investigar.' },
      { speaker: 'mikel', text: `Hoy vamos a examinar datos abiertos sobre ${topic}.` },
      { speaker: 'ane', text: 'No hace falta adivinar: consulta las evidencias, compara las cifras y decide con argumentos.' }
    ] : [
      { speaker: 'ane', text: 'Kaixo! Ane naiz. Misterio bat ikertuko dugu.' },
      { speaker: 'mikel', text: `Gaur datu irekiak aztertuko ditugu: ${topic}.` },
      { speaker: 'ane', text: 'Ez asmatu: begiratu ebidentziak, alderatu datuak eta arrazoitu zure erabakia.' }
    ];
  }

  beforeQuestion(step: number, lang: Lang): ChatLine {
    const speaker = step % 2 === 0 ? 'mikel' : 'ane';
    const es = step === 8 ? 'Ahora toca pensar en una decisión ciudadana.' : step === 3 ? 'Ya tenemos una primera idea. ¡Vamos a investigar!' : step === 9 ? 'Vamos a aplicar lo aprendido a una situación nueva.' : 'Mira los datos y piensa antes de elegir.';
    const eu = step === 8 ? 'Orain herritar-erabaki bat pentsatuko dugu.' : step === 3 ? 'Lehen ideia badugu. Iker dezagun!' : step === 9 ? 'Ikasitakoa egoera berri batean erabiliko dugu.' : 'Begiratu datuak eta pentsatu aukeratu aurretik.';
    return { speaker, text: lang === 'es' ? es : eu };
  }

  afterAnswer(step: number, lang: Lang): ChatLine {
    return { speaker: step % 2 === 0 ? 'ane' : 'mikel', kind: 'feedback', text: lang === 'es' ? 'Respuesta registrada. Sigamos contrastando las evidencias.' : 'Erantzuna gordeta. Jarrai dezagun ebidentziak alderatzen.' };
  }
}

export type Speaker = 'ane' | 'mikel' | 'student';
export interface ChatLine { speaker: Speaker; text: string; kind?: 'message' | 'answer' | 'feedback'; }

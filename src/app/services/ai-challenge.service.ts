import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";

export type ChallengeArea = "lectura" | "matematicas" | "ciencias";

export interface ChallengeHistoryItem {
  adventure: string;
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

export interface ChallengeRequest {
  language: "es" | "eu";
  grade: number;
  area: ChallengeArea;
  progress: Array<{
    area: string;
    correct: number;
    answered: number;
    percent: number | null;
  }>;
  adventures: Array<{
    id: string;
    answered: number;
  }>;
  history: ChallengeHistoryItem[];
}

export interface AIChallenge {
  title: string;
  context: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  hint: string;
}

@Injectable({ providedIn: "root" })
export class AiChallengeService {
  private readonly http = inject(HttpClient);
  private readonly endpoint =
    "https://erronka-ai-api.haizea-dev.workers.dev/api/challenge";

  generate(request: ChallengeRequest): Promise<AIChallenge> {
    return firstValueFrom(
      this.http.post<AIChallenge>(this.endpoint, request),
    );
  }
}

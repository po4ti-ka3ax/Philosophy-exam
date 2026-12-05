export interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  topic: string;
  note?: string;
  flag?: string;
  source: string;
  mergedFrom?: string[];
}

/** learn = instant check after each answer; exam = results only at the end */
export type Mode = 'learn' | 'exam';

export interface Session {
  title: string;
  mode: Mode;
  questionIds: number[];
  /** Display order of options per question: optionOrder[qid][displayPos] = original option index */
  optionOrder: Record<number, number[]>;
  /** Chosen answer per question, stored as the ORIGINAL option index */
  answers: Record<number, number>;
  current: number;
  finished: boolean;
  startedAt: number;
  finishedAt?: number;
}

export interface QuestionStat {
  correct: number;
  wrong: number;
  /** result of the most recent attempt */
  lastCorrect: boolean;
}

export type Stats = Record<number, QuestionStat>;

export interface Settings {
  mode: Mode;
  shuffleQuestions: boolean;
  /** null = all questions */
  limit: number | null;
}

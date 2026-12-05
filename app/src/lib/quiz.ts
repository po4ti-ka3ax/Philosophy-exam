import { BY_ID } from './data';
import type { Mode, Session, Stats } from '../types';

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createSession(params: {
  title: string;
  ids: number[];
  mode: Mode;
  shuffleQuestions: boolean;
  limit: number | null;
}): Session {
  let ids = params.shuffleQuestions ? shuffle(params.ids) : [...params.ids];
  if (params.limit && params.limit < ids.length) ids = ids.slice(0, params.limit);
  // Options are always shuffled: in the source bank the correct answer is usually listed first.
  const optionOrder: Record<number, number[]> = {};
  for (const id of ids) {
    const q = BY_ID.get(id)!;
    optionOrder[id] = shuffle(q.options.map((_, i) => i));
  }
  return {
    title: params.title,
    mode: params.mode,
    questionIds: ids,
    optionOrder,
    answers: {},
    current: 0,
    finished: false,
    startedAt: Date.now(),
  };
}

export const isCorrect = (qid: number, answer: number | undefined) =>
  answer !== undefined && BY_ID.get(qid)!.correctIndex === answer;

export function recordAnswer(stats: Stats, qid: number, correct: boolean): Stats {
  const prev = stats[qid] ?? { correct: 0, wrong: 0, lastCorrect: false };
  return {
    ...stats,
    [qid]: {
      correct: prev.correct + (correct ? 1 : 0),
      wrong: prev.wrong + (correct ? 0 : 1),
      lastCorrect: correct,
    },
  };
}

/** Questions whose most recent attempt was wrong. */
export const mistakeIds = (stats: Stats) =>
  Object.entries(stats)
    .filter(([, s]) => !s.lastCorrect)
    .map(([id]) => Number(id));

export interface SessionResult {
  total: number;
  correct: number;
  answered: number;
  wrongIds: number[];
  byTopic: { topic: string; total: number; correct: number }[];
}

export function summarize(session: Session): SessionResult {
  const topics = new Map<string, { total: number; correct: number }>();
  const wrongIds: number[] = [];
  let correct = 0;
  let answered = 0;
  for (const id of session.questionIds) {
    const q = BY_ID.get(id)!;
    const ans = session.answers[id];
    const ok = isCorrect(id, ans);
    if (ans !== undefined) answered++;
    if (ok) correct++;
    else wrongIds.push(id);
    const t = topics.get(q.topic) ?? { total: 0, correct: 0 };
    t.total++;
    if (ok) t.correct++;
    topics.set(q.topic, t);
  }
  const byTopic = [...topics.entries()]
    .map(([topic, v]) => ({ topic, ...v }))
    .sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total);
  return { total: session.questionIds.length, correct, answered, wrongIds, byTopic };
}

export const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

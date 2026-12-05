import raw from '../data/questions.json';
import type { Question } from '../types';

export const QUESTIONS: Question[] = raw as Question[];

export const BY_ID: Map<number, Question> = new Map(QUESTIONS.map((q) => [q.id, q]));

export interface TopicInfo {
  name: string;
  ids: number[];
}

/** Topics sorted by question count (desc), then alphabetically. */
export const TOPICS: TopicInfo[] = (() => {
  const map = new Map<string, number[]>();
  for (const q of QUESTIONS) {
    const list = map.get(q.topic) ?? [];
    list.push(q.id);
    map.set(q.topic, list);
  }
  return [...map.entries()]
    .map(([name, ids]) => ({ name, ids }))
    .sort((a, b) => b.ids.length - a.ids.length || a.name.localeCompare(b.name, 'ru'));
})();

/** Russian plural: plural(5, ['вопрос', 'вопроса', 'вопросов']) */
export function plural(n: number, forms: [string, string, string]): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return forms[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
  return forms[2];
}

export const qWord = (n: number) => `${n} ${plural(n, ['вопрос', 'вопроса', 'вопросов'])}`;

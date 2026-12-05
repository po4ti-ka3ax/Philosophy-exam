import { useMemo, useState } from 'react';
import { QUESTIONS, TOPICS, qWord } from '../lib/data';
import { mistakeIds, percent } from '../lib/quiz';
import type { Mode, Session, Settings, Stats } from '../types';
import ProgressBar from './ProgressBar';

interface Props {
  settings: Settings;
  onSettings: (s: Settings) => void;
  stats: Stats;
  session: Session | null;
  onStart: (title: string, ids: number[], overrides?: Partial<Settings>) => void;
  onContinue: () => void;
  onDiscard: () => void;
  onReset: () => void;
}

const LIMITS: { label: string; value: number | null }[] = [
  { label: 'Все', value: null },
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
];

const MODES: { value: Mode; label: string; hint: string }[] = [
  { value: 'learn', label: 'Обучение', hint: 'Ответ проверяется сразу, с пояснением' },
  { value: 'exam', label: 'Экзамен', hint: 'Результат — только в конце теста' },
];

export default function Home({ settings, onSettings, stats, session, onStart, onContinue, onDiscard, onReset }: Props) {
  const [query, setQuery] = useState('');
  const mistakes = useMemo(() => mistakeIds(stats), [stats]);
  const seen = Object.keys(stats).length;
  const solved = Object.values(stats).filter((s) => s.lastCorrect).length;

  const topics = TOPICS.filter((t) => t.name.toLowerCase().includes(query.trim().toLowerCase()));
  const set = (patch: Partial<Settings>) => onSettings({ ...settings, ...patch });

  return (
    <main className="flex flex-col gap-5">
      <header className="pt-2">
        <p className="text-sm font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400">Тренажёр</p>
        <h1 className="mt-1 text-2xl font-bold leading-tight sm:text-3xl">Подготовка к экзамену по философии</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {qWord(QUESTIONS.length)} по {TOPICS.length} темам. Прогресс сохраняется в браузере автоматически.
        </p>
      </header>

      {session && (
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
          <p className="font-semibold">Незавершённый тест: {session.title}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Вопрос {session.current + 1} из {session.questionIds.length} · отвечено{' '}
            {Object.keys(session.answers).length} · режим «{session.mode === 'learn' ? 'Обучение' : 'Экзамен'}»
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary" onClick={onContinue}>Продолжить</button>
            <button className="btn-secondary" onClick={() => confirm('Удалить незавершённый тест?') && onDiscard()}>
              Начать заново
            </button>
          </div>
        </section>
      )}

      <section className="card">
        <h2 className="text-lg font-semibold">Ваш прогресс</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Stat value={seen} label="изучено" />
          <Stat value={`${percent(solved, seen)}%`} label="точность" />
          <Stat value={mistakes.length} label="ошибок" />
        </div>
        <div className="mt-3">
          <ProgressBar value={percent(seen, QUESTIONS.length)} />
          <p className="mt-1 text-xs text-slate-500">Пройдено {percent(seen, QUESTIONS.length)}% банка вопросов</p>
        </div>
      </section>

      <section className="card flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Настройки теста</h2>
        <div>
          <p className="label">Режим</p>
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((m) => (
              <button
                key={m.value}
                onClick={() => set({ mode: m.value })}
                aria-pressed={settings.mode === m.value}
                className={`segment ${settings.mode === m.value ? 'segment-on' : ''}`}
              >
                <span className="block font-semibold">{m.label}</span>
                <span className="mt-0.5 block text-xs opacity-80">{m.hint}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label">Количество вопросов</p>
          <div className="flex flex-wrap gap-2">
            {LIMITS.map((l) => (
              <button
                key={l.label}
                onClick={() => set({ limit: l.value })}
                aria-pressed={settings.limit === l.value}
                className={`chip ${settings.limit === l.value ? 'chip-on' : ''}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3">
          <span>
            <span className="block font-medium">Перемешать вопросы</span>
            <span className="block text-xs text-slate-500">Варианты ответов перемешиваются всегда</span>
          </span>
          <input
            type="checkbox"
            className="h-6 w-6 shrink-0 accent-indigo-600"
            checked={settings.shuffleQuestions}
            onChange={(e) => set({ shuffleQuestions: e.target.checked })}
          />
        </label>
      </section>

      <section className="flex flex-col gap-3">
        <button className="btn-primary w-full py-4 text-lg" onClick={() => onStart('Все вопросы', QUESTIONS.map((q) => q.id))}>
          Все вопросы · {QUESTIONS.length}
        </button>
        {mistakes.length > 0 && (
          <button
            className="btn-secondary w-full py-3"
            onClick={() => onStart('Работа над ошибками', mistakes)}
          >
            Работа над ошибками · {mistakes.length}
          </button>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-lg font-semibold">Темы</h2>
          <span className="text-sm text-slate-500">{TOPICS.length}</span>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск темы…"
          className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-indigo-900"
        />
        <ul className="grid gap-2 sm:grid-cols-2">
          {topics.map((t) => {
            const done = t.ids.filter((id) => stats[id]).length;
            const right = t.ids.filter((id) => stats[id]?.lastCorrect).length;
            return (
              <li key={t.name}>
                <button
                  onClick={() => onStart(t.name, t.ids)}
                  className="flex h-full min-h-16 w-full flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-400 hover:shadow-sm active:scale-[0.99] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-medium leading-snug">{t.name}</span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {t.ids.length}
                    </span>
                  </span>
                  <ProgressBar value={percent(done, t.ids.length)} small />
                  <span className="text-xs text-slate-500">
                    {done ? `Изучено ${done} из ${t.ids.length} · верно ${percent(right, done)}%` : 'Ещё не начато'}
                  </span>
                </button>
              </li>
            );
          })}
          {topics.length === 0 && <li className="text-slate-500">Темы не найдены</li>}
        </ul>
      </section>

      <footer className="mt-4 border-t border-slate-200 pt-4 text-center dark:border-slate-800">
        <button
          className="min-h-11 rounded-lg px-4 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          onClick={() =>
            confirm('Сбросить весь прогресс? Статистика, ошибки и незавершённый тест будут удалены без возможности восстановления.') &&
            onReset()
          }
        >
          Сбросить прогресс
        </button>
      </footer>
    </main>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-xl bg-slate-100 px-2 py-3 dark:bg-slate-800">
      <div className="text-xl font-bold sm:text-2xl">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}

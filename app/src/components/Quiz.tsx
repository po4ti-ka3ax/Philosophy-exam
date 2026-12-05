import { useEffect } from 'react';
import { BY_ID } from '../lib/data';
import { isCorrect, percent } from '../lib/quiz';
import type { Session } from '../types';
import ProgressBar from './ProgressBar';

interface Props {
  session: Session;
  onAnswer: (qid: number, originalIndex: number) => void;
  onMove: (index: number) => void;
  onFinish: () => void;
  onExit: () => void;
}

const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];

export default function Quiz({ session, onAnswer, onMove, onFinish, onExit }: Props) {
  const { questionIds, current, mode } = session;
  const total = questionIds.length;
  const qid = questionIds[current];
  const q = BY_ID.get(qid)!;
  const order = session.optionOrder[qid];
  const chosen = session.answers[qid];
  const answeredCount = Object.keys(session.answers).length;
  const isLast = current === total - 1;
  const revealed = mode === 'learn' && chosen !== undefined;
  const correctCount = questionIds.filter((id) => isCorrect(id, session.answers[id])).length;

  const next = () => (isLast ? tryFinish() : onMove(current + 1));
  const prev = () => current > 0 && onMove(current - 1);

  const tryFinish = () => {
    const missing = total - answeredCount;
    if (mode === 'exam' && missing > 0) {
      if (!confirm(`Без ответа: ${missing}. Они будут засчитаны как ошибки. Завершить тест?`)) return;
    } else if (mode === 'learn' && !isLast && !confirm('Завершить тест досрочно? Неотвеченные вопросы будут засчитаны как ошибки.')) {
      return;
    }
    onFinish();
  };

  // Desktop keyboard shortcuts: 1–5 choose, Enter / → next, ← back (exam mode).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= order.length) {
        if (!revealed) onAnswer(qid, order[n - 1]);
      } else if ((e.key === 'Enter' || e.key === 'ArrowRight') && chosen !== undefined) {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft' && mode === 'exam') {
        prev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const optionClass = (orig: number) => {
    const base =
      'flex w-full min-h-14 items-start gap-3 rounded-xl border-2 p-3 text-left text-base leading-snug transition sm:p-4';
    if (revealed) {
      if (orig === q.correctIndex)
        return `${base} border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40`;
      if (orig === chosen) return `${base} border-rose-500 bg-rose-50 dark:bg-rose-950/40`;
      return `${base} border-slate-200 bg-white opacity-70 dark:border-slate-800 dark:bg-slate-900`;
    }
    if (orig === chosen) return `${base} border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50`;
    return `${base} border-slate-200 bg-white hover:border-indigo-400 active:scale-[0.99] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600`;
  };

  return (
    <main className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <button className="btn-secondary min-h-11 px-3 text-sm" onClick={onExit}>
          ← На главную
        </button>
        <span className="truncate text-sm text-slate-500" title={session.title}>
          {session.title}
        </span>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
          <span className="font-semibold">
            Вопрос {current + 1} из {total}
          </span>
          <span className="text-slate-500">
            {mode === 'learn'
              ? `Верно: ${correctCount} из ${answeredCount}`
              : `Отвечено: ${answeredCount} из ${total}`}
          </span>
        </div>
        <ProgressBar value={percent(mode === 'learn' ? answeredCount : current + 1, total)} />
      </div>

      <article className="card">
        <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
          {q.topic}
        </span>
        <h2 className="mt-3 break-words text-lg font-semibold leading-snug sm:text-xl">{q.question}</h2>

        <ul className="mt-4 flex flex-col gap-2.5">
          {order.map((orig, pos) => (
            <li key={orig}>
              <button
                className={optionClass(orig)}
                onClick={() => !revealed && onAnswer(qid, orig)}
                aria-pressed={orig === chosen}
                disabled={revealed}
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {LETTERS[pos]}
                </span>
                <span className="min-w-0 break-words">{q.options[orig]}</span>
              </button>
            </li>
          ))}
        </ul>

        {revealed && (
          <div
            role="status"
            className={`mt-4 rounded-xl p-4 ${
              chosen === q.correctIndex
                ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100'
                : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100'
            }`}
          >
            <p className="font-semibold">{chosen === q.correctIndex ? '✓ Верно!' : '✗ Неверно'}</p>
            <p className="mt-1">
              Правильный ответ: <b>{q.options[q.correctIndex]}</b>
            </p>
            {q.note && <p className="mt-2 text-sm opacity-90">Пояснение: {q.note}</p>}
          </div>
        )}
      </article>

      <nav className="sticky bottom-0 -mx-4 flex gap-2 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 dark:border-slate-800 dark:bg-slate-950/95">
        {mode === 'exam' && (
          <button className="btn-secondary flex-1" onClick={prev} disabled={current === 0}>
            Назад
          </button>
        )}
        {mode === 'exam' && !isLast && (
          <button className="btn-secondary flex-1" onClick={tryFinish}>
            Завершить
          </button>
        )}
        <button
          className="btn-primary flex-[2]"
          onClick={next}
          disabled={mode === 'learn' && chosen === undefined}
        >
          {isLast ? 'Завершить тест' : mode === 'exam' && chosen === undefined ? 'Пропустить' : 'Далее'}
        </button>
      </nav>
      {mode === 'learn' && !isLast && answeredCount > 0 && (
        <button className="self-center text-sm text-slate-500 underline-offset-2 hover:underline" onClick={tryFinish}>
          Завершить досрочно и посмотреть итоги
        </button>
      )}
      <p className="hidden text-center text-xs text-slate-400 sm:block">
        Клавиши: 1–5 — выбрать ответ, Enter — далее{mode === 'exam' ? ', ← — назад' : ''}
      </p>
    </main>
  );
}

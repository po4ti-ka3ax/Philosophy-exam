import { useMemo } from 'react';
import { BY_ID, qWord } from '../lib/data';
import { percent, summarize } from '../lib/quiz';
import type { Session } from '../types';
import ProgressBar from './ProgressBar';

interface Props {
  session: Session;
  onRetryWrong: (ids: number[]) => void;
  onRestart: () => void;
  onHome: () => void;
}

function grade(p: number): { text: string; color: string } {
  if (p >= 90) return { text: 'Отлично!', color: 'text-emerald-600 dark:text-emerald-400' };
  if (p >= 75) return { text: 'Хорошо', color: 'text-lime-600 dark:text-lime-400' };
  if (p >= 50) return { text: 'Удовлетворительно', color: 'text-amber-600 dark:text-amber-400' };
  return { text: 'Нужно повторить', color: 'text-rose-600 dark:text-rose-400' };
}

function duration(ms: number): string {
  const min = Math.floor(ms / 60000);
  const sec = Math.round((ms % 60000) / 1000);
  return min ? `${min} мин ${sec} с` : `${sec} с`;
}

export default function Summary({ session, onRetryWrong, onRestart, onHome }: Props) {
  const r = useMemo(() => summarize(session), [session]);
  const p = percent(r.correct, r.total);
  const g = grade(p);

  return (
    <main className="flex flex-col gap-5">
      <header className="pt-2">
        <p className="text-sm font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400">Итоги теста</p>
        <h1 className="mt-1 break-words text-2xl font-bold leading-tight">{session.title}</h1>
      </header>

      <section className="card text-center">
        <div className={`text-5xl font-bold ${g.color}`}>{p}%</div>
        <div className={`mt-1 text-lg font-semibold ${g.color}`}>{g.text}</div>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Верно {r.correct} из {r.total} · ошибок {r.total - r.correct - (r.total - r.answered)}
          {r.total - r.answered > 0 && ` · без ответа ${r.total - r.answered}`}
        </p>
        {session.finishedAt && (
          <p className="mt-1 text-sm text-slate-500">
            Режим «{session.mode === 'learn' ? 'Обучение' : 'Экзамен'}» · время {duration(session.finishedAt - session.startedAt)}
          </p>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {r.wrongIds.length > 0 && (
            <button className="btn-primary" onClick={() => onRetryWrong(r.wrongIds)}>
              Повторить только ошибки · {r.wrongIds.length}
            </button>
          )}
          <button className="btn-secondary" onClick={onRestart}>
            Пройти заново
          </button>
          <button className="btn-secondary" onClick={onHome}>
            На главную
          </button>
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">Точность по темам</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {r.byTopic.map((t) => (
            <li key={t.topic}>
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 break-words">{t.topic}</span>
                <span className="shrink-0 font-semibold">
                  {t.correct}/{t.total} · {percent(t.correct, t.total)}%
                </span>
              </div>
              <ProgressBar value={percent(t.correct, t.total)} small />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">
          {r.wrongIds.length ? `Ошибки и пропуски · ${qWord(r.wrongIds.length)}` : 'Ошибок нет — все ответы верны!'}
        </h2>
        {r.wrongIds.map((id, i) => {
          const q = BY_ID.get(id)!;
          const ans = session.answers[id];
          return (
            <article key={id} className="card">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-500">№ {i + 1}</span>
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-semibold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                  {q.topic}
                </span>
              </div>
              <p className="mt-2 break-words font-medium leading-snug">{q.question}</p>
              <p className="mt-2 break-words rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-900 dark:bg-rose-950/40 dark:text-rose-100">
                Ваш ответ: {ans === undefined ? <i>без ответа</i> : q.options[ans]}
              </p>
              <p className="mt-1.5 break-words rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
                Правильный ответ: <b>{q.options[q.correctIndex]}</b>
              </p>
              {q.note && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Пояснение: {q.note}</p>}
            </article>
          );
        })}
      </section>
    </main>
  );
}

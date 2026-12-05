import { useEffect, useState } from 'react';
import Home from './components/Home';
import Quiz from './components/Quiz';
import Summary from './components/Summary';
import { createSession, isCorrect, recordAnswer } from './lib/quiz';
import {
  clearAll,
  DEFAULT_SETTINGS,
  loadSession,
  loadSettings,
  loadStats,
  saveSession,
  saveSettings,
  saveStats,
} from './lib/storage';
import type { Session, Settings, Stats } from './types';

type Screen = 'home' | 'quiz' | 'summary';

export default function App() {
  // Restore everything from localStorage so a reload never loses progress.
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [screen, setScreen] = useState<Screen>(() => {
    const s = loadSession();
    return !s ? 'home' : s.finished ? 'summary' : 'quiz';
  });

  useEffect(() => {
    saveSession(session);
  }, [session]);
  useEffect(() => {
    saveStats(stats);
  }, [stats]);
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);
  useEffect(() => {
    // Some browsers return a Promise from scrollTo; keep the effect's return value empty.
    window.scrollTo({ top: 0 });
  }, [screen]);

  const start = (title: string, ids: number[], overrides?: Partial<Settings>) => {
    const cfg = { ...settings, ...overrides };
    setSession(createSession({ title, ids, ...cfg }));
    setScreen('quiz');
  };

  /** Learn mode: lock the answer and record it immediately. */
  const answerLearn = (qid: number, answer: number) => {
    if (!session || session.answers[qid] !== undefined) return;
    setSession({ ...session, answers: { ...session.answers, [qid]: answer } });
    setStats((st) => recordAnswer(st, qid, isCorrect(qid, answer)));
  };

  /** Exam mode: answers can be changed until the test is finished. */
  const answerExam = (qid: number, answer: number) => {
    if (!session) return;
    setSession({ ...session, answers: { ...session.answers, [qid]: answer } });
  };

  const finish = () => {
    if (!session) return;
    if (session.mode === 'exam') {
      setStats((st) => {
        let next = st;
        for (const id of session.questionIds) next = recordAnswer(next, id, isCorrect(id, session.answers[id]));
        return next;
      });
    }
    setSession({ ...session, finished: true, finishedAt: Date.now() });
    setScreen('summary');
  };

  const goHome = () => {
    if (session?.finished) setSession(null);
    setScreen('home');
  };

  const resetProgress = () => {
    clearAll();
    setSession(null);
    setStats({});
    setSettings(DEFAULT_SETTINGS);
    setScreen('home');
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 pb-10 pt-4 sm:px-6 sm:pt-8">
      {screen === 'home' && (
        <Home
          settings={settings}
          onSettings={setSettings}
          stats={stats}
          session={session && !session.finished ? session : null}
          onStart={start}
          onContinue={() => setScreen('quiz')}
          onDiscard={() => setSession(null)}
          onReset={resetProgress}
        />
      )}
      {screen === 'quiz' && session && (
        <Quiz
          session={session}
          onAnswer={session.mode === 'learn' ? answerLearn : answerExam}
          onMove={(index) => setSession({ ...session, current: index })}
          onFinish={finish}
          onExit={() => setScreen('home')}
        />
      )}
      {screen === 'summary' && session && (
        <Summary
          session={session}
          onRetryWrong={(ids) =>
            start(
              session.title.startsWith('Повтор ошибок') ? session.title : `Повтор ошибок: ${session.title}`,
              ids,
              { limit: null },
            )
          }
          onRestart={() => start(session.title, session.questionIds, { limit: null })}
          onHome={goHome}
        />
      )}
    </div>
  );
}

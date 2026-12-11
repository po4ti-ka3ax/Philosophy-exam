import type { Session, Settings, Stats } from '../types';

const KEYS = {
  session: 'philo-exam.session.v2',
  stats: 'philo-exam.stats.v2',
  settings: 'philo-exam.settings.v2',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode / quota exceeded: the app keeps working without persistence.
  }
}

export const DEFAULT_SETTINGS: Settings = { mode: 'learn', shuffleQuestions: true, limit: null };

export const loadSession = () => read<Session | null>(KEYS.session, null);
export const saveSession = (s: Session | null) => write(KEYS.session, s);

export const loadStats = () => read<Stats>(KEYS.stats, {});
export const saveStats = (s: Stats) => write(KEYS.stats, s);

export const loadSettings = () => ({ ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(KEYS.settings, {}) });
export const saveSettings = (s: Settings) => write(KEYS.settings, s);

export function clearAll(): void {
  Object.values(KEYS).forEach((k) => write(k, null));
}

/**
 * Daily challenge system: each day generates a unique seed
 * so all players compete on identical conditions.
 */

const DAILY_STORAGE_KEY = "trae_daily";

export interface DailyRecord {
  date: string;
  seed: number;
  score: number | null;
  grade: string | null;
  role: string | null;
  completed: boolean;
}

/**
 * Get today's date string (YYYY-MM-DD in UTC).
 */
function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Generate a deterministic seed from a date string.
 * Uses simple hash to produce consistent numbers.
 */
function dateSeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return Math.abs(hash) % 100000;
}

/**
 * Get today's daily challenge info.
 */
export function getDailyChallenge(): { seed: number; date: string; alreadyPlayed: boolean; bestScore: number | null } {
  const today = getTodayKey();
  const seed = dateSeed(today);
  const record = getDailyRecord(today);

  return {
    seed,
    date: today,
    alreadyPlayed: record?.completed ?? false,
    bestScore: record?.score ?? null,
  };
}

/**
 * Record a daily challenge completion.
 */
export function recordDailyResult(score: number, grade: string, role: string): void {
  const today = getTodayKey();
  const record: DailyRecord = {
    date: today,
    seed: dateSeed(today),
    score,
    grade,
    role,
    completed: true,
  };

  const history = getDailyHistory();
  history[today] = record;
  localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(history));
}

/**
 * Get the streak count (consecutive days with a completed challenge).
 */
export function getDailyStreak(): number {
  const history = getDailyHistory();
  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    if (history[key]?.completed) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

function getDailyRecord(date: string): DailyRecord | null {
  const history = getDailyHistory();
  return history[date] ?? null;
}

function getDailyHistory(): Record<string, DailyRecord> {
  try {
    const data = localStorage.getItem(DAILY_STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

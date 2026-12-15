const STORAGE_KEY = 'aptiforge_arcade_v2';

const defaultState = {
  theme: 'dark',
  streak: 0,
  lastActiveDate: null,
  xp: 0,
  bestCombo: 0,
  bestSprintScore: 0,
  totalSolved: 0,
  totalCorrect: 0,
  totalTimeSec: 0,
  topics: {},
};

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function getRankFromXp(xp) {
  if (xp >= 1500) return { title: '👑 Grandmaster Speedster', nextAt: null };
  if (xp >= 700) return { title: '💎 Diamond Hacker', nextAt: 1500 };
  if (xp >= 300) return { title: '🥇 Gold Shortcut Striker', nextAt: 700 };
  if (xp >= 100) return { title: '🥈 Silver Tactician', nextAt: 300 };
  return { title: '🏅 Bronze Cadet', nextAt: 100 };
}

export function getComboMultiplier(combo) {
  if (combo >= 8) return 4;
  if (combo >= 5) return 3;
  if (combo >= 3) return 2;
  if (combo >= 2) return 1.5;
  return 1;
}

export class ProgressStore {
  constructor() {
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return { ...structuredClone(defaultState), ...JSON.parse(raw) };
    } catch {
      return structuredClone(defaultState);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota errors
    }
  }

  getTheme() {
    return this.state.theme || 'dark';
  }

  setTheme(theme) {
    this.state.theme = theme;
    this.save();
  }

  touchStreak() {
    const today = getTodayStr();
    const yesterday = getYesterdayStr();
    if (this.state.lastActiveDate === today) return;

    if (this.state.lastActiveDate === yesterday) {
      this.state.streak += 1;
    } else {
      this.state.streak = 1;
    }
    this.state.lastActiveDate = today;
    this.save();
  }

  getTopicDifficulty(topicId) {
    return this.state.topics[topicId]?.difficulty || 'medium';
  }

  recordAttempt({ topicId, isCorrect, timeSec, targetSeconds, currentCombo = 0 }) {
    this.touchStreak();

    this.state.totalSolved += 1;
    if (isCorrect) this.state.totalCorrect += 1;
    this.state.totalTimeSec += timeSec;

    if (currentCombo > this.state.bestCombo) {
      this.state.bestCombo = currentCombo;
    }

    const mult = isCorrect ? getComboMultiplier(currentCombo) : 0;
    const speedBonus = isCorrect && timeSec <= targetSeconds ? 10 : 0;
    const earnedXp = isCorrect ? Math.round(15 * mult) + speedBonus : 2; // participation XP
    this.state.xp += earnedXp;

    if (!this.state.topics[topicId]) {
      this.state.topics[topicId] = {
        solved: 0,
        correct: 0,
        totalTimeSec: 0,
        difficulty: 'medium',
        consecutiveFastCorrect: 0,
        consecutiveWrong: 0,
      };
    }

    const t = this.state.topics[topicId];
    t.solved += 1;
    t.totalTimeSec += timeSec;

    if (isCorrect) {
      t.correct += 1;
      t.consecutiveWrong = 0;
      if (timeSec <= targetSeconds) {
        t.consecutiveFastCorrect += 1;
        if (t.consecutiveFastCorrect >= 3) {
          t.difficulty = t.difficulty === 'easy' ? 'medium' : 'hard';
          t.consecutiveFastCorrect = 0;
        }
      } else {
        t.consecutiveFastCorrect = 0;
      }
    } else {
      t.consecutiveFastCorrect = 0;
      t.consecutiveWrong += 1;
      if (t.consecutiveWrong >= 2) {
        t.difficulty = t.difficulty === 'hard' ? 'medium' : 'easy';
        t.consecutiveWrong = 0;
      }
    }

    this.save();
    return earnedXp;
  }

  updateBestSprint(score) {
    if (score > this.state.bestSprintScore) {
      this.state.bestSprintScore = score;
      this.save();
    }
  }

  resetAll() {
    const currentTheme = this.state.theme;
    this.state = structuredClone(defaultState);
    this.state.theme = currentTheme;
    this.save();
  }
}

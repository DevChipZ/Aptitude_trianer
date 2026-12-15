const STORAGE_KEY = 'quantpulse_state_v1';

const defaultState = {
  theme: 'dark',
  streak: 0,
  lastActiveDate: null,
  sprintBest: 0,
  totalSolved: 0,
  totalCorrect: 0,
  totalTimeSec: 0,
  topics: {
    percentages: { solved: 0, correct: 0, totalTime: 0, difficulty: 'easy', recentStreak: 0 },
    profitLoss: { solved: 0, correct: 0, totalTime: 0, difficulty: 'easy', recentStreak: 0 },
    timeWork: { solved: 0, correct: 0, totalTime: 0, difficulty: 'easy', recentStreak: 0 },
    ratioMixtures: { solved: 0, correct: 0, totalTime: 0, difficulty: 'easy', recentStreak: 0 },
    numberSeries: { solved: 0, correct: 0, totalTime: 0, difficulty: 'easy', recentStreak: 0 },
    codingDecoding: { solved: 0, correct: 0, totalTime: 0, difficulty: 'easy', recentStreak: 0 },
    bloodDirections: { solved: 0, correct: 0, totalTime: 0, difficulty: 'easy', recentStreak: 0 }
  },
  mockHistory: []
};

class ProgressStore {
  constructor() {
    this.state = this.load();
    this.checkDailyStreak();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultState),
        ...parsed,
        topics: { ...structuredClone(defaultState.topics), ...(parsed.topics || {}) }
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Storage save skipped:', e);
    }
  }

  getTodayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  checkDailyStreak() {
    const today = this.getTodayStr();
    const last = this.state.lastActiveDate;
    if (!last) return;
    const diffDays = Math.floor((new Date(today) - new Date(last)) / 86400000);
    if (diffDays > 1) {
      this.state.streak = 0;
      this.save();
    }
  }

  touchActivity() {
    const today = this.getTodayStr();
    if (this.state.lastActiveDate !== today) {
      if (this.state.lastActiveDate) {
        const diffDays = Math.floor((new Date(today) - new Date(this.state.lastActiveDate)) / 86400000);
        this.state.streak = diffDays === 1 ? this.state.streak + 1 : 1;
      } else {
        this.state.streak = 1;
      }
      this.state.lastActiveDate = today;
      this.save();
    }
  }

  recordAttempt(topicId, isCorrect, timeSec, targetSec) {
    this.touchActivity();
    const clampedTime = Math.max(1, Math.min(300, Math.round(timeSec)));
    this.state.totalSolved += 1;
    if (isCorrect) this.state.totalCorrect += 1;
    this.state.totalTimeSec += clampedTime;

    if (this.state.topics[topicId]) {
      const t = this.state.topics[topicId];
      t.solved += 1;
      if (isCorrect) {
        t.correct += 1;
        t.recentStreak = t.recentStreak >= 0 ? t.recentStreak + 1 : 1;
        // Adaptive difficulty bump after 3 fast correct answers
        if (t.recentStreak >= 3 && clampedTime <= targetSec * 1.15) {
          if (t.difficulty === 'easy') t.difficulty = 'medium';
          else if (t.difficulty === 'medium') t.difficulty = 'hard';
          t.recentStreak = 0;
        }
      } else {
        t.recentStreak = t.recentStreak <= 0 ? t.recentStreak - 1 : -1;
        if (t.recentStreak <= -2) {
          if (t.difficulty === 'hard') t.difficulty = 'medium';
          else if (t.difficulty === 'medium') t.difficulty = 'easy';
          t.recentStreak = 0;
        }
      }
      t.totalTime += clampedTime;
    }
    this.save();
  }

  updateSprintBest(score) {
    this.touchActivity();
    if (score > this.state.sprintBest) {
      this.state.sprintBest = score;
      this.save();
      return true;
    }
    return false;
  }

  saveMockResult(result) {
    this.touchActivity();
    this.state.mockHistory.unshift({
      ...result,
      date: new Date().toLocaleDateString()
    });
    if (this.state.mockHistory.length > 15) {
      this.state.mockHistory.length = 15;
    }
    this.save();
  }

  setTheme(theme) {
    this.state.theme = theme;
    this.save();
  }

  resetAll() {
    const keepTheme = this.state.theme;
    this.state = structuredClone(defaultState);
    this.state.theme = keepTheme;
    this.save();
  }
}

export const store = new ProgressStore();

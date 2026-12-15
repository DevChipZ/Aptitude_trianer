import { TOPICS, COMPANY_MOCKS, generateByTopic, generateMockPaper } from './generators/index.js';
import { CHEAT_LESSONS } from './cheats.js';
import { ProgressStore, getRankFromXp, getComboMultiplier } from './store.js';
import { ArenaTimer } from './timer.js';
import { Scratchpad } from './scratchpad.js';
import { SpiderCoach } from './coach.js';
import { SpiderCoach } from './coach.js';

const coach = new SpiderCoach();
const store = new ProgressStore();
const scratchpad = new Scratchpad(document.getElementById('scratchpad-canvas'));
const coach = new SpiderCoach();

let activeCheatFilter = 'all';
let activeLoungeTab = 'quant';

const LOUNGE_DATA = {
  quant: {
    badge: '⚡ QUANT SNIPERS',
    title: 'Skip 3-Minute Equations With Ratio & Fraction Webs',
    desc: 'Convert decimal percentages to fractions, apply CP:MP discount ratios in one step, and solve Time & Work using whole-number LCM tanks.',
    bullets: [
      '37.5% = 3/8 and 62.5% = 5/8 instant snap',
      'CP : MP = (100 - D%) : (100 + P%) golden ratio',
      'LCM tank method for workers & inlet/drain pipes',
    ],
    ctaTopic: 'percentages',
    ctaLabel: 'Drill Quant Cheats →',
  },
  logic: {
    badge: '🧩 PATTERN RADAR',
    title: 'Spot Sequence Jumps & Code Traps Before Option Guessing',
    desc: 'Check difference ladders and square offsets fast, snipe first/last letters in coded words, and cancel opposite directions before Pythagoras.',
    bullets: [
      '1st vs. 2nd difference ladder & n² ± k radar',
      'First/last letter check + 27-rank mirror pairs',
      'Cancel N/S & E/W walks before (3,4,5) / (6,8,10)',
    ],
    ctaTopic: 'numberSeries',
    ctaLabel: 'Drill Logic Cheats →',
  },
  boss: {
    badge: '🎯 CUTOFF BOSSES',
    title: 'Simulate TCS NQT, Infosys & Accenture Clock Pressure',
    desc: 'Build reflex speed in 60s Combo Sprints, then clear timed Company Boss Runs with optional -0.25 negative marking and speed diagnostics.',
    bullets: [
      '1.5x → 4x combo multipliers in 60-second sprints',
      'Optional -0.25 negative marking toggle for realism',
      'Flags "Time-Trap" topics where speed lags accuracy',
    ],
    ctaMock: 'tcs-nqt',
    ctaLabel: 'Start TCS NQT Boss Run →',
  },
};

let session = {
  mode: 'practice',
  topicId: 'percentages',
  mockId: null,
  negativeMarking: false,
  questions: [],
  userAnswers: [],
  questionTimes: [],
  markedReview: [],
  currentIndex: 0,
  answeredCurrent: false,
  combo: 0,
  peakCombo: 0,
  sprintPoints: 0,
  sprintCorrectCount: 0,
};

const timer = new ArenaTimer({
  onQuestionTick: (sec) => {
    const q = session.questions[session.currentIndex];
    const target = q ? q.targetSeconds : 25;
    const el = document.getElementById('arena-q-timer');
    const box = document.getElementById('arena-q-timer-box');
    el.textContent = `${sec}s`;

    box.classList.remove('text-emerald-500', 'text-amber-500', 'text-rose-500');
    if (sec <= target * 0.75) {
      box.classList.add('text-emerald-500');
    } else if (sec <= target) {
      box.classList.add('text-amber-500');
    } else {
      box.classList.add('text-rose-500');
    }
  },
  onGlobalTick: (remSec) => {
    const mins = String(Math.floor(remSec / 60)).padStart(2, '0');
    const secs = String(remSec % 60).padStart(2, '0');
    document.getElementById('arena-global-timer').textContent = `${mins}:${secs}`;

    if (session.mode === 'sprint') {
      const pct = ((60 - remSec) / 60) * 100;
      document.getElementById('arena-progress-bar').style.width = `${pct}%`;
    }
  },
  onGlobalEnd: () => {
    finishSession();
  },
});

function updateTopHud() {
  document.getElementById('streak-count').textContent = store.state.streak;
  document.getElementById('header-xp').textContent = `${store.state.xp} XP`;
}

function updateComboBadge() {
  const mult = getComboMultiplier(session.combo);
  const badge = document.getElementById('arena-combo-badge');
  badge.textContent = `🔥 Combo ${session.combo} • ${mult}x`;
}

function applyTheme(theme) {
  const html = document.documentElement;
  const icon = document.getElementById('theme-icon');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (theme === 'dark') {
    html.classList.add('dark');
    icon.textContent = '☀️';
    metaTheme?.setAttribute('content', '#05070e');
  } else {
    html.classList.remove('dark');
    icon.textContent = '🌙';
    metaTheme?.setAttribute('content', '#f8fafc');
  }
  store.setTheme(theme);
}

function showView(viewName) {
  if (viewName !== 'arena') {
    timer.stopAll();
  }

  document.querySelectorAll('.view-section').forEach((el) => el.classList.add('hidden'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === viewName);
  });

  updateTopHud();
  coach.onViewChange(viewName);

  if (viewName === 'home') {
    renderHomeStats();
    renderLoungePanel();
  }
  if (viewName === 'cheats') renderCheatDojo();
  if (viewName === 'topics') renderTopicsGrid();
  if (viewName === 'mocks') renderMocksGrid();
  if (viewName === 'stats') renderAnalytics();
  if (viewName === 'sprint') startSprint();
}

function renderLoungePanel() {
  document.querySelectorAll('[data-lounge-tab]').forEach((btn) => {
    const isActive = btn.dataset.loungeTab === activeLoungeTab;
    btn.className = isActive
      ? 'lounge-tab-btn px-4 py-2 rounded-xl text-xs font-extrabold transition-all bg-sky-600 dark:bg-electric text-white dark:text-obsidian'
      : 'lounge-tab-btn px-4 py-2 rounded-xl text-xs font-extrabold transition-all text-slate-600 dark:text-slate-300 hover:text-sky-500';
  });

  const item = LOUNGE_DATA[activeLoungeTab] || LOUNGE_DATA.quant;
  const panel = document.getElementById('lounge-stage-panel');
  if (!panel) return;

  panel.innerHTML = `
    <div class="lg:col-span-7 space-y-3">
      <span class="inline-block text-[11px] font-black px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-electric">
        ${item.badge}
      </span>
      <h3 class="text-xl sm:text-2xl font-extrabold">${item.title}</h3>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${item.desc}</p>
      <div class="pt-1">
        <button id="lounge-cta-btn" class="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-electric dark:hover:bg-sky-300 text-white dark:text-obsidian font-extrabold text-xs transition-colors">
          ${item.ctaLabel}
        </button>
      </div>
    </div>

    <div class="lg:col-span-5 space-y-2.5">
      ${item.bullets.map((b, idx) => `
        <div class="p-3.5 rounded-xl bg-white dark:bg-navycard border border-slate-200 dark:border-slate-800 flex items-center gap-3 text-xs font-semibold">
          <span class="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-500 font-black flex items-center justify-center shrink-0">0${idx + 1}</span>
          <span>${b}</span>
        </div>
      `).join('')}
    </div>
  `;

  document.getElementById('lounge-cta-btn')?.addEventListener('click', () => {
    if (item.ctaMock) startMock(item.ctaMock);
    else startPractice(item.ctaTopic || 'percentages');
  });
}

function renderHomeStats() {
  const s = store.state;
  const rank = getRankFromXp(s.xp);
  document.getElementById('player-rank-pill').textContent = `${rank.title} (${s.xp} XP)`;
  document.getElementById('home-stat-xp').textContent = s.xp;
  document.getElementById('home-stat-combo').textContent = `${s.bestCombo}x`;
  document.getElementById('home-stat-best-sprint').textContent = `${s.bestSprintScore} pts`;

  const acc = s.totalSolved > 0 ? `${Math.round((s.totalCorrect / s.totalSolved) * 100)}%` : '0%';
  const avg = s.totalSolved > 0 ? `${(s.totalTimeSec / s.totalSolved).toFixed(1)}s` : '--';
  document.getElementById('home-stat-acc-speed').textContent = `${acc} • ${avg}`;
}

function renderCheatDojo() {
  const pillsWrap = document.getElementById('cheat-filter-pills');
  const filters = [{ id: 'all', label: 'All Cheat Codes (12)' }, ...TOPICS.map((t) => ({ id: t.id, label: `${t.icon} ${t.name}` }))];

  pillsWrap.innerHTML = filters.map((f) => {
    const active = activeCheatFilter === f.id;
    const cls = active
      ? 'bg-sky-600 dark:bg-electric text-white dark:text-obsidian font-bold'
      : 'bg-white dark:bg-navycard border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-500';
    return `<button data-cheat-filter="${f.id}" class="px-3 py-1.5 rounded-xl text-xs transition-colors ${cls}">${f.label}</button>`;
  }).join('');

  pillsWrap.querySelectorAll('[data-cheat-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCheatFilter = btn.dataset.cheatFilter;
      renderCheatDojo();
    });
  });

  const list = activeCheatFilter === 'all'
    ? CHEAT_LESSONS
    : CHEAT_LESSONS.filter((c) => c.topicId === activeCheatFilter);

  const grid = document.getElementById('cheats-grid');
  grid.innerHTML = list.map((c) => `
    <div class="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navycard flex flex-col justify-between gap-4 hover:border-sky-500/60 transition-colors">
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-black tracking-wide text-sky-600 dark:text-electric">${c.codeName}</span>
          <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-navysurface text-slate-600 dark:text-slate-300">${c.topicName}</span>
        </div>

        <p class="text-sm font-bold text-slate-900 dark:text-white">${c.rule}</p>

        <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs">
          <span class="font-extrabold text-amber-700 dark:text-amber-300">🔍 Trigger Clue:</span>
          <span class="text-slate-700 dark:text-slate-200 ml-1">${c.spotClue}</span>
        </div>

        <div class="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 font-mono text-xs font-bold text-sky-800 dark:text-sky-200">
          ${c.formula}
        </div>

        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-900 dark:text-emerald-200">
          <span class="font-extrabold">⚡ Example:</span> ${c.example}
        </div>
      </div>

      <button data-drill-cheat="${c.topicId}" class="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-electric dark:hover:bg-sky-300 text-white dark:text-obsidian font-extrabold text-xs transition-colors">
        🎮 Practice ${c.topicName} Cheat Now →
      </button>
    </div>
  `).join('');

  grid.querySelectorAll('[data-drill-cheat]').forEach((btn) => {
    btn.addEventListener('click', () => startPractice(btn.dataset.drillCheat));
  });
}

function renderTopicsGrid() {
  const grid = document.getElementById('topics-grid');
  grid.innerHTML = TOPICS.map((t) => {
    const stat = store.state.topics[t.id];
    const diff = store.getTopicDifficulty(t.id);
    const solved = stat?.solved || 0;
    const acc = solved > 0 ? Math.round((stat.correct / solved) * 100) : null;

    return `
      <div class="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navycard flex flex-col justify-between gap-4 hover:border-sky-500/60 transition-colors">
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">${t.category}</span>
            <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-600 dark:text-electric uppercase">${diff}</span>
          </div>
          <div class="flex items-center gap-2.5">
            <span class="text-2xl">${t.icon}</span>
            <h3 class="text-lg font-bold">${t.name}</h3>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">${t.description}</p>
        </div>

        <div class="space-y-2.5">
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>Target: <strong>${t.targetSeconds}s</strong></span>
            <span>${solved > 0 ? `${solved} solved (${acc}%)` : 'Unplayed stage'}</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button data-view-cheat="${t.id}" class="py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:border-sky-500">
              📖 Cheat Sheet
            </button>
            <button data-start-topic="${t.id}" class="py-2 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-electric dark:hover:bg-sky-300 text-white dark:text-obsidian font-extrabold text-xs">
              Play Stage →
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('[data-start-topic]').forEach((btn) => {
    btn.addEventListener('click', () => startPractice(btn.dataset.startTopic));
  });
  grid.querySelectorAll('[data-view-cheat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCheatFilter = btn.dataset.viewCheat;
      showView('cheats');
    });
  });
}

function renderMocksGrid() {
  const grid = document.getElementById('mocks-grid');
  grid.innerHTML = COMPANY_MOCKS.map((m) => `
    <div class="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navycard flex flex-col justify-between gap-4">
      <div class="space-y-2">
        <span class="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          ${m.badge}
        </span>
        <h3 class="text-lg font-bold">${m.company}</h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400">${m.description}</p>
      </div>
      <div class="space-y-3">
        <div class="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span>📝 ${m.questionCount} Boss Qs</span>
          <span>⏱️ ${Math.floor(m.durationSeconds / 60)} Mins</span>
        </div>
        <button data-start-mock="${m.id}" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-colors">
          Start Boss Run
        </button>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-start-mock]').forEach((btn) => {
    btn.addEventListener('click', () => startMock(btn.dataset.startMock));
  });
}

function renderAnalytics() {
  const rank = getRankFromXp(store.state.xp);
  const grid = document.getElementById('analytics-grid');

  const rankCard = `
    <div class="md:col-span-2 p-5 rounded-2xl border border-sky-500/40 bg-white dark:bg-navycard flex flex-wrap items-center justify-between gap-4">
      <div>
        <div class="text-xs font-bold uppercase text-sky-600 dark:text-electric">Current Arcade Rank</div>
        <div class="text-xl font-extrabold mt-0.5">${rank.title}</div>
        <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">
          ${rank.nextAt ? `${rank.nextAt - store.state.xp} XP away from next rank` : 'Max Rank Unlocked!'}
        </div>
      </div>
      <div class="flex gap-4 text-right">
        <div>
          <div class="text-xs text-slate-500 dark:text-slate-400">Total XP</div>
          <div class="text-xl font-extrabold text-sky-500 dark:text-electric">${store.state.xp}</div>
        </div>
        <div>
          <div class="text-xs text-slate-500 dark:text-slate-400">Best Combo</div>
          <div class="text-xl font-extrabold text-amber-500">${store.state.bestCombo}x</div>
        </div>
      </div>
    </div>
  `;

  const topicCards = TOPICS.map((t) => {
    const stat = store.state.topics[t.id];
    if (!stat || stat.solved === 0) {
      return `
        <div class="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navycard flex items-center justify-between">
          <div>
            <div class="font-bold flex items-center gap-2"><span>${t.icon}</span><span>${t.name}</span></div>
            <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">No attempts recorded yet</div>
          </div>
          <button data-quick-drill="${t.id}" class="px-3 py-1.5 rounded-lg bg-sky-500/15 text-sky-600 dark:text-electric text-xs font-bold">
            Play
          </button>
        </div>
      `;
    }

    const acc = Math.round((stat.correct / stat.solved) * 100);
    const avgSec = Number((stat.totalTimeSec / stat.solved).toFixed(1));
    let badgeText = '⚡ Fast & Accurate';
    let badgeClass = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';

    if (acc < 60) {
      badgeText = '📖 Review Cheat Code';
      badgeClass = 'bg-rose-500/15 text-rose-600 dark:text-rose-400';
    } else if (avgSec > t.targetSeconds) {
      badgeText = '🐢 Time-Trap (Speed Up)';
      badgeClass = 'bg-amber-500/15 text-amber-600 dark:text-amber-400';
    }

    return `
      <div class="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navycard space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="font-bold text-base flex items-center gap-2"><span>${t.icon}</span><span>${t.name}</span></div>
          <span class="text-xs font-bold px-2.5 py-1 rounded-full ${badgeClass}">${badgeText}</span>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center pt-1">
          <div class="p-2 rounded-xl bg-slate-50 dark:bg-navysurface">
            <div class="text-[11px] text-slate-500 dark:text-slate-400">Solved</div>
            <div class="font-extrabold text-sm">${stat.solved}</div>
          </div>
          <div class="p-2 rounded-xl bg-slate-50 dark:bg-navysurface">
            <div class="text-[11px] text-slate-500 dark:text-slate-400">Accuracy</div>
            <div class="font-extrabold text-sm">${acc}%</div>
          </div>
          <div class="p-2 rounded-xl bg-slate-50 dark:bg-navysurface">
            <div class="text-[11px] text-slate-500 dark:text-slate-400">Avg / Target</div>
            <div class="font-extrabold text-sm">${avgSec}s / ${t.targetSeconds}s</div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  grid.innerHTML = rankCard + topicCards;
  grid.querySelectorAll('[data-quick-drill]').forEach((btn) => {
    btn.addEventListener('click', () => startPractice(btn.dataset.quickDrill));
  });
}

function startPractice(topicId = 'percentages') {
  const diff = topicId === 'mixed' ? 'medium' : store.getTopicDifficulty(topicId);
  session = {
    mode: 'practice',
    topicId,
    mockId: null,
    negativeMarking: false,
    questions: [generateByTopic(topicId, diff)],
    userAnswers: [null],
    questionTimes: [0],
    markedReview: [false],
    currentIndex: 0,
    answeredCurrent: false,
    combo: 0,
    peakCombo: 0,
    sprintPoints: 0,
    sprintCorrectCount: 0,
  };
  setupArenaChrome();
  coach.onArenaStart('practice');
  renderCurrentQuestion();
}

function startSprint() {
  session = {
    mode: 'sprint',
    topicId: 'sprint',
    mockId: null,
    negativeMarking: false,
    questions: [generateByTopic('sprint', 'easy')],
    userAnswers: [null],
    questionTimes: [0],
    markedReview: [false],
    currentIndex: 0,
    answeredCurrent: false,
    combo: 0,
    peakCombo: 0,
    sprintPoints: 0,
    sprintCorrectCount: 0,
  };
  setupArenaChrome();
  coach.onArenaStart('sprint');
  timer.startGlobal(60);
  renderCurrentQuestion();
}

function startMock(mockId) {
  const { preset, questions } = generateMockPaper(mockId);
  const neg = document.getElementById('mock-negative-toggle').checked;
  session = {
    mode: 'mock',
    topicId: mockId,
    mockId,
    negativeMarking: neg,
    questions,
    userAnswers: new Array(questions.length).fill(null),
    questionTimes: new Array(questions.length).fill(0),
    markedReview: new Array(questions.length).fill(false),
    currentIndex: 0,
    answeredCurrent: false,
    combo: 0,
    peakCombo: 0,
    sprintPoints: 0,
    sprintCorrectCount: 0,
  };
  setupArenaChrome(preset.company);
  coach.onArenaStart('mock');
  timer.startGlobal(preset.durationSeconds);
  renderCurrentQuestion();
}

function setupArenaChrome(customTitle = null) {
  document.querySelectorAll('.view-section').forEach((el) => el.classList.add('hidden'));
  document.getElementById('view-arena').classList.remove('hidden');

  document.getElementById('arena-global-timer-box').classList.toggle('hidden', session.mode === 'practice');
  document.getElementById('arena-progress-wrap').classList.toggle('hidden', session.mode === 'practice');
  document.getElementById('mark-review-btn').classList.toggle('hidden', session.mode !== 'mock');
  document.getElementById('mock-palette-box').classList.toggle('hidden', session.mode !== 'mock');
  document.getElementById('mock-prev-btn').classList.toggle('hidden', session.mode !== 'mock');
  document.getElementById('submit-mock-btn').classList.toggle('hidden', session.mode !== 'mock');

  if (customTitle) {
    document.getElementById('arena-mode-title').textContent = customTitle;
  } else if (session.mode === 'sprint') {
    document.getElementById('arena-mode-title').textContent = '⚡ 60s Combo Sprint';
  } else {
    const topicObj = TOPICS.find((t) => t.id === session.topicId);
    document.getElementById('arena-mode-title').textContent = topicObj ? topicObj.name : 'Random Gauntlet';
  }
  updateComboBadge();
}

function renderCurrentQuestion() {
  const idx = session.currentIndex;
  const q = session.questions[idx];
  const chosen = session.userAnswers[idx];

  document.getElementById('arena-difficulty-badge').textContent = q.difficulty;
  document.getElementById('arena-target-time').textContent = `${q.targetSeconds}s`;
  updateComboBadge();

  if (session.mode === 'mock') {
    document.getElementById('arena-counter').textContent = `Q${idx + 1} / ${session.questions.length}`;
    const pct = ((idx + 1) / session.questions.length) * 100;
    document.getElementById('arena-progress-bar').style.width = `${pct}%`;
  } else if (session.mode === 'sprint') {
    document.getElementById('arena-counter').textContent = `Pts: ${session.sprintPoints} • Hits: ${session.sprintCorrectCount}`;
  } else {
    document.getElementById('arena-counter').textContent = `Q${idx + 1} (${q.topicName})`;
  }

  document.getElementById('question-text').textContent = q.question;
  document.getElementById('solution-drawer').classList.add('hidden');
  document.getElementById('next-question-btn').classList.toggle('hidden', session.mode !== 'mock');

  const letters = ['A', 'B', 'C', 'D'];
  const grid = document.getElementById('options-grid');
  grid.innerHTML = q.options.map((opt, i) => {
    let styleClass = 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navysurface hover:border-sky-500 dark:hover:border-electric';
    if (session.mode === 'mock' && chosen === i) {
      styleClass = 'border-sky-500 bg-sky-500/15 dark:border-electric dark:bg-electric/15 ring-1 ring-sky-500';
    }
    return `
      <button data-option-index="${i}" class="option-card w-full text-left p-4 rounded-xl border ${styleClass} flex items-center gap-3.5 min-h-[54px]">
        <span class="w-8 h-8 rounded-lg bg-white dark:bg-navycard border border-slate-300 dark:border-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
          ${letters[i]}
        </span>
        <span class="font-semibold text-sm sm:text-base">${opt}</span>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('[data-option-index]').forEach((btn) => {
    btn.addEventListener('click', () => handleOptionSelect(Number(btn.dataset.optionIndex)));
  });

  if (session.mode === 'mock') {
    renderMockPalette();
    const markBtn = document.getElementById('mark-review-btn');
    markBtn.classList.toggle('border-amber-500', session.markedReview[idx]);
    markBtn.classList.toggle('text-amber-500', session.markedReview[idx]);
  }

  session.answeredCurrent = false;
  timer.startQuestion();
}

function handleOptionSelect(optIdx) {
  const idx = session.currentIndex;
  const q = session.questions[idx];

  if (session.mode === 'mock') {
    const elapsed = timer.stopQuestion();
    session.questionTimes[idx] += elapsed;
    session.userAnswers[idx] = optIdx;
    renderCurrentQuestion();
    return;
  }

  if (session.answeredCurrent) return;
  session.answeredCurrent = true;

  const elapsed = timer.stopQuestion();
  const isCorrect = optIdx === q.correctIndex;
  session.userAnswers[idx] = optIdx;
  session.questionTimes[idx] = elapsed;

  if (isCorrect) {
    session.combo += 1;
    if (session.combo > session.peakCombo) session.peakCombo = session.combo;
  } else {
    session.combo = 0;
  }

  const earnedXp = store.recordAttempt({
    topicId: q.topicId,
    isCorrect,
    timeSec: elapsed,
    targetSeconds: q.targetSeconds,
    currentCombo: session.combo,
  });

  updateTopHud();
  updateComboBadge();
  coach.onAnswer({
    isCorrect,
    isFast: elapsed <= q.targetSeconds,
    mode: session.mode,
    combo: session.combo,
  });

  const buttons = document.querySelectorAll('[data-option-index]');
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    btn.classList.remove('hover:border-sky-500', 'dark:hover:border-electric');
    if (i === q.correctIndex) {
      btn.classList.add('border-emerald-500', 'bg-emerald-500/15', 'text-emerald-800', 'dark:text-emerald-200');
    } else if (i === optIdx && !isCorrect) {
      btn.classList.add('border-rose-500', 'bg-rose-500/15', 'text-rose-800', 'dark:text-rose-200');
    } else {
      btn.classList.add('opacity-60');
    }
  });

  if (session.mode === 'sprint') {
    if (isCorrect) {
      const mult = getComboMultiplier(session.combo);
      session.sprintCorrectCount += 1;
      session.sprintPoints += Math.round(100 * mult);
    }
    setTimeout(() => {
      advanceQuestion();
    }, 380);
    return;
  }

  const drawer = document.getElementById('solution-drawer');
  const statusBadge = document.getElementById('solution-status-badge');
  const speedVerdict = document.getElementById('solution-speed-verdict');

  if (isCorrect) {
    statusBadge.textContent = `✅ +${earnedXp} XP • Solved in ${elapsed}s!`;
    statusBadge.className = 'font-bold text-base text-emerald-600 dark:text-emerald-400';
  } else {
    statusBadge.textContent = `❌ +${earnedXp} XP • Answer: ${q.options[q.correctIndex]}`;
    statusBadge.className = 'font-bold text-base text-rose-600 dark:text-rose-400';
  }

  if (isCorrect && elapsed <= q.targetSeconds) {
    speedVerdict.textContent = `⚡ Beat ${q.targetSeconds}s target!`;
    speedVerdict.className = 'text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
  } else if (isCorrect) {
    speedVerdict.textContent = `🐢 ${elapsed - q.targetSeconds}s over target — try cheat`;
    speedVerdict.className = 'text-xs font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400';
  } else {
    speedVerdict.textContent = `Target: ${q.targetSeconds}s`;
    speedVerdict.className = 'text-xs font-bold px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
  }

  document.getElementById('solution-shortcut').textContent = q.shortcutTrick;
  document.getElementById('solution-standard').textContent = q.standardSteps;
  drawer.classList.remove('hidden');
  document.getElementById('next-question-btn').classList.remove('hidden');
}

function advanceQuestion() {
  if (session.mode === 'mock') {
    const elapsed = timer.stopQuestion();
    session.questionTimes[session.currentIndex] += elapsed;
    if (session.currentIndex < session.questions.length - 1) {
      session.currentIndex += 1;
      renderCurrentQuestion();
    } else {
      finishSession();
    }
    return;
  }

  const nextDiff = session.mode === 'sprint'
    ? 'easy'
    : session.topicId === 'mixed'
      ? 'medium'
      : store.getTopicDifficulty(session.topicId);

  const nextQ = generateByTopic(session.topicId, nextDiff);
  session.questions.push(nextQ);
  session.userAnswers.push(null);
  session.questionTimes.push(0);
  session.currentIndex += 1;
  renderCurrentQuestion();
}

function renderMockPalette() {
  const palette = document.getElementById('mock-palette-grid');
  palette.innerHTML = session.questions.map((_, i) => {
    const isCurr = i === session.currentIndex;
    const isAnswered = session.userAnswers[i] !== null;
    const isMarked = session.markedReview[i];

    let cls = 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-navysurface';
    if (isMarked) cls = 'border-amber-500 bg-amber-500/20 text-amber-600 dark:text-amber-300';
    else if (isAnswered) cls = 'border-emerald-500 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300';

    if (isCurr) cls += ' ring-2 ring-sky-500';

    return `
      <button data-jump-q="${i}" class="w-9 h-9 rounded-lg border text-xs font-bold ${cls}">
        ${i + 1}
      </button>
    `;
  }).join('');

  palette.querySelectorAll('[data-jump-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const elapsed = timer.stopQuestion();
      session.questionTimes[session.currentIndex] += elapsed;
      session.currentIndex = Number(btn.dataset.jumpQ);
      renderCurrentQuestion();
    });
  });
}

function finishSession() {
  timer.stopAll();

  if (session.mode === 'sprint') {
    store.updateBestSprint(session.sprintPoints);
  }

  let correctCount = 0;
  let attemptedCount = 0;
  let totalTime = 0;
  let runningCombo = 0;

  session.questions.forEach((q, i) => {
    const ans = session.userAnswers[i];
    const t = session.questionTimes[i] || 0;
    totalTime += t;
    if (ans !== null) {
      attemptedCount += 1;
      const isCorrect = ans === q.correctIndex;
      if (isCorrect) {
        correctCount += 1;
        runningCombo += 1;
        if (runningCombo > session.peakCombo) session.peakCombo = runningCombo;
      } else {
        runningCombo = 0;
      }
      if (session.mode === 'mock') {
        store.recordAttempt({
          topicId: q.topicId,
          isCorrect,
          timeSec: Math.max(1, t),
          targetSeconds: q.targetSeconds,
          currentCombo: runningCombo,
        });
      }
    }
  });

  updateTopHud();

  const wrongCount = attemptedCount - correctCount;
  const rawScore = session.negativeMarking
    ? Number((correctCount - wrongCount * 0.25).toFixed(2))
    : correctCount;

  const totalQs = session.mode === 'mock' ? session.questions.length : Math.max(1, attemptedCount);
  const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const avgTime = attemptedCount > 0 ? (totalTime / attemptedCount).toFixed(1) : '0';

  if (session.mode === 'sprint') {
    document.getElementById('report-title').textContent = '⚡ 60s Combo Sprint Results';
    document.getElementById('report-score').textContent = `${session.sprintPoints} pts`;
  } else {
    document.getElementById('report-title').textContent =
      session.mode === 'mock' ? '🎯 Company Boss Run Report' : '🧠 Stage Summary';
    document.getElementById('report-score').textContent = `${rawScore} / ${totalQs}`;
  }

  document.getElementById('report-accuracy').textContent = `${accuracy}%`;
  document.getElementById('report-avg-time').textContent = `${avgTime}s`;
  document.getElementById('report-verdict').textContent = `🔥 ${session.peakCombo}x Peak Combo`;

  coach.say(`Run finished! ${accuracy}% accuracy at ${avgTime}s per question. Check any red threads below!`, accuracy >= 70 ? 'hyped' : 'thinking', '🏁 WEBBY • DEBRIEF');

  const reviewList = document.getElementById('report-review-list');
  reviewList.innerHTML = session.questions.map((q, i) => {
    const ans = session.userAnswers[i];
    if (session.mode !== 'mock' && ans === null) return '';
    const isCorrect = ans === q.correctIndex;
    const userText = ans !== null ? q.options[ans] : 'Skipped';

    return `
      <div class="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navycard space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-bold px-2.5 py-0.5 rounded ${isCorrect ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'}">
            Q${i + 1} • ${isCorrect ? 'Correct' : ans === null ? 'Unattempted' : 'Incorrect'}
          </span>
          <span class="text-xs text-slate-500 dark:text-slate-400">
            Time: <strong>${session.questionTimes[i] || 0}s</strong> (Target: ${q.targetSeconds}s)
          </span>
        </div>
        <p class="font-semibold text-sm sm:text-base">${q.question}</p>
        <div class="text-xs flex flex-wrap gap-4">
          <span>Your Answer: <strong>${userText}</strong></span>
          <span class="text-emerald-600 dark:text-emerald-400">Correct Answer: <strong>${q.options[q.correctIndex]}</strong></span>
        </div>
        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line">
          <strong class="text-emerald-600 dark:text-emerald-400">⚡ Cheat Code:</strong> ${q.shortcutTrick}
        </div>
      </div>
    `;
  }).join('');

  showView('report');
}

document.querySelectorAll('[data-nav]').forEach((btn) => {
  btn.addEventListener('click', () => showView(btn.dataset.nav));
});

document.querySelectorAll('[data-lounge-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeLoungeTab = btn.dataset.loungeTab;
    renderLoungePanel();
  });
});

document.getElementById('hero-start-sprint').addEventListener('click', () => showView('sprint'));
document.getElementById('hero-interactive-card')?.addEventListener('click', () => showView('sprint'));
document.getElementById('start-mixed-practice').addEventListener('click', () => startPractice('mixed'));
document.getElementById('next-question-btn').addEventListener('click', advanceQuestion);

document.getElementById('mock-prev-btn').addEventListener('click', () => {
  if (session.currentIndex > 0) {
    const elapsed = timer.stopQuestion();
    session.questionTimes[session.currentIndex] += elapsed;
    session.currentIndex -= 1;
    renderCurrentQuestion();
  }
});

document.getElementById('mark-review-btn').addEventListener('click', () => {
  session.markedReview[session.currentIndex] = !session.markedReview[session.currentIndex];
  renderMockPalette();
});

document.getElementById('submit-mock-btn').addEventListener('click', finishSession);

document.getElementById('arena-exit-btn').addEventListener('click', () => {
  if (session.questions.some((_, i) => session.userAnswers[i] !== null)) {
    finishSession();
  } else {
    showView('home');
  }
});

document.getElementById('report-retry-btn').addEventListener('click', () => {
  if (session.mode === 'sprint') startSprint();
  else if (session.mode === 'mock') startMock(session.mockId);
  else startPractice(session.topicId);
});

document.getElementById('theme-toggle-btn').addEventListener('click', () => {
  const next = store.getTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
});

document.getElementById('reset-stats-btn').addEventListener('click', () => {
  store.resetAll();
  updateTopHud();
  renderAnalytics();
  renderHomeStats();
});

const scratchModal = document.getElementById('scratchpad-modal');
function openScratchpad() {
  scratchModal.classList.remove('hidden');
  scratchpad.resize();
}
function closeScratchpad() {
  scratchModal.classList.add('hidden');
}

document.getElementById('toggle-scratchpad-btn').addEventListener('click', () => {
  if (scratchModal.classList.contains('hidden')) openScratchpad();
  else closeScratchpad();
});
document.getElementById('scratchpad-close-btn').addEventListener('click', closeScratchpad);
document.getElementById('scratchpad-clear-btn').addEventListener('click', () => scratchpad.clear());
document.querySelectorAll('.pen-color-btn').forEach((btn) => {
  btn.addEventListener('click', () => scratchpad.setColor(btn.dataset.penColor));
});

document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  if (e.key.toLowerCase() === 's') {
    e.preventDefault();
    if (scratchModal.classList.contains('hidden')) openScratchpad();
    else closeScratchpad();
    return;
  }

  if (e.key === 'Escape' && !scratchModal.classList.contains('hidden')) {
    closeScratchpad();
    return;
  }

  const arenaVisible = !document.getElementById('view-arena').classList.contains('hidden');
  if (!arenaVisible) return;

  const keyMap = { '1': 0, 'a': 0, '2': 1, 'b': 1, '3': 2, 'c': 2, '4': 3, 'd': 3 };
  const lower = e.key.toLowerCase();
  if (lower in keyMap) {
    handleOptionSelect(keyMap[lower]);
  } else if (e.key === 'Enter' && (session.answeredCurrent || session.mode === 'mock')) {
    advanceQuestion();
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

applyTheme(store.getTheme());
updateTopHud();
showView('home');

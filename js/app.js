import { store } from './store.js';
import { QuestionStopwatch, CountdownTimer } from './timer.js';
import { ScratchpadController } from './scratchpad.js';
import { TOPICS, COMPANY_MOCKS, generateQuestion, generateMockPaper } from './generators/index.js';

class QuantPulseApp {
  constructor() {
    this.viewEl = document.getElementById('app-view');
    this.currentRoute = 'home';
    this.stopwatch = new QuestionStopwatch((sec) => {
      const el = document.getElementById('live-q-timer');
      if (el) {
        el.textContent = `${sec}s`;
        const target = Number(el.dataset.target || 35);
        el.className = sec > target
          ? 'font-mono font-bold text-[var(--danger)]'
          : 'font-mono font-bold text-[var(--accent)]';
      }
    });
    this.countdown = null;
    this.scratchpad = new ScratchpadController('scratchpad-canvas');
    this.deferredInstallPrompt = null;

    // Active Practice State
    this.practiceTopic = 'mixed';
    this.practiceDifficulty = 'auto';
    this.currentQuestion = null;
    this.answeredCurrent = false;
    this.selectedOption = null;

    // Sprint State
    this.sprintActive = false;
    this.sprintScore = 0;
    this.sprintCombo = 0;
    this.sprintSolved = 0;
    this.sprintCorrect = 0;

    // Mock Exam State
    this.mockSession = null;

    this.initTheme();
    this.bindGlobalEvents();
    this.registerServiceWorker();
    this.navigate('home');
  }

  initTheme() {
    const isLight = store.state.theme === 'light';
    document.documentElement.classList.toggle('light-theme', isLight);
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.textContent = isLight ? '🌙' : '☀️';
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      const installBtn = document.getElementById('install-pwa-btn');
      if (installBtn) installBtn.classList.remove('hidden');
    });
  }

  bindGlobalEvents() {
    // Navigation buttons
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const route = btn.getAttribute('data-nav');
        this.navigate(route);
      });
    });

    // Theme switch
    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
      const next = store.state.theme === 'dark' ? 'light' : 'dark';
      store.setTheme(next);
      this.initTheme();
    });

    // Install PWA
    document.getElementById('install-pwa-btn')?.addEventListener('click', async () => {
      if (!this.deferredInstallPrompt) return;
      this.deferredInstallPrompt.prompt();
      await this.deferredInstallPrompt.userChoice;
      this.deferredInstallPrompt = null;
      document.getElementById('install-pwa-btn')?.classList.add('hidden');
    });

    // Scratchpad Modal Controls
    const modal = document.getElementById('scratchpad-modal');
    const openPad = () => {
      modal?.classList.remove('hidden');
      setTimeout(() => this.scratchpad.resize(), 30);
    };
    const closePad = () => modal?.classList.add('hidden');

    document.getElementById('toggle-scratchpad-btn')?.addEventListener('click', () => {
      if (modal?.classList.contains('hidden')) openPad();
      else closePad();
    });
    document.getElementById('close-scratchpad-btn')?.addEventListener('click', closePad);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closePad();
    });
    document.getElementById('pad-clear-btn')?.addEventListener('click', () => this.scratchpad.clear());
    document.getElementById('pad-undo-btn')?.addEventListener('click', () => this.scratchpad.undo());
    document.querySelectorAll('[data-pad-color]').forEach((swatch) => {
      swatch.addEventListener('click', () => {
        this.scratchpad.setColor(swatch.getAttribute('data-pad-color'));
      });
    });

    // Desktop Keyboard Shortcuts (1-4 / A-D to pick, Enter for Next, S for Scratchpad)
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      const key = e.key.toLowerCase();

      if (key === 's') {
        e.preventDefault();
        if (modal?.classList.contains('hidden')) openPad();
        else closePad();
        return;
      }
      if (key === 'escape') {
        closePad();
        return;
      }

      const map = { '1': 0, 'a': 0, '2': 1, 'b': 1, '3': 2, 'c': 2, '4': 3, 'd': 3 };
      if (key in map) {
        const optionButtons = document.querySelectorAll('.option-btn');
        if (optionButtons[map[key]] && !optionButtons[map[key]].disabled) {
          optionButtons[map[key]].click();
        }
      } else if (key === 'enter') {
        const nextBtn = document.getElementById('next-question-btn');
        if (nextBtn) nextBtn.click();
      }
    });
  }

  updateHeaderStats() {
    const streakEl = document.getElementById('header-streak');
    if (streakEl) streakEl.textContent = store.state.streak;

    document.querySelectorAll('.nav-item').forEach((item) => {
      const active = item.getAttribute('data-nav') === this.currentRoute;
      item.classList.toggle('nav-active', active);
    });
  }

  cleanupTimers() {
    this.stopwatch.pause();
    if (this.countdown) {
      this.countdown.stop();
      this.countdown = null;
    }
  }

  navigate(route, params = {}) {
    this.cleanupTimers();
    this.currentRoute = route;
    this.updateHeaderStats();

    if (route === 'home') this.renderHome();
    else if (route === 'sprint') this.renderSprintSetup();
    else if (route === 'practice') {
      if (params.topicId) this.practiceTopic = params.topicId;
      this.renderPracticeArena(true);
    } else if (route === 'mocks') this.renderMocksHub();
    else if (route === 'stats') this.renderStatsDashboard();
  }

  // ==================== 1. HOME LAUNCHPAD ====================
  renderHome() {
    const s = store.state;
    const accuracy = s.totalSolved > 0 ? Math.round((s.totalCorrect / s.totalSolved) * 100) : 0;
    const avgSec = s.totalSolved > 0 ? Math.round(s.totalTimeSec / s.totalSolved) : 0;

    this.viewEl.innerHTML = `
      <div class="space-y-6">
        <!-- Hero Banner -->
        <section class="qp-card p-5 sm:p-7 relative overflow-hidden">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
              <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30">
                <span>⚡ Infinite Procedural Questions</span>
                <span>•</span>
                <span>15-Sec Shortcuts</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Master Aptitude & Logical Reasoning at Exam Speed
              </h1>
              <p class="text-sm sm:text-base text-[var(--text-secondary)]">
                Zero repeated questions. Practice with fresh algorithmic numbers, per-question speed telemetry, 15-second mental tricks, and company placement mocks.
              </p>
            </div>
            <div class="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
              <button id="hero-sprint-btn" class="qp-btn-primary px-5 py-3 rounded-xl text-sm flex items-center justify-center gap-2 w-full sm:w-auto">
                <span>⚡</span>
                <span>Start 60s Speed Sprint</span>
              </button>
              <button id="hero-practice-btn" class="qp-btn-secondary px-5 py-3 rounded-xl text-sm font-semibold w-full sm:w-auto">
                Practice by Topic
              </button>
            </div>
          </div>

          <!-- Quick Telemetry Strip -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-[var(--border-color)]">
            <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div class="text-xs text-[var(--text-muted)]">Solved</div>
              <div class="text-xl font-bold mt-0.5">${s.totalSolved}</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div class="text-xs text-[var(--text-muted)]">Accuracy</div>
              <div class="text-xl font-bold mt-0.5 text-[var(--success)]">${accuracy}%</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div class="text-xs text-[var(--text-muted)]">Avg Speed / Q</div>
              <div class="text-xl font-bold mt-0.5 text-[var(--accent)]">${avgSec}s</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div class="text-xs text-[var(--text-muted)]">60s Sprint Best</div>
              <div class="text-xl font-bold mt-0.5 text-[var(--warning)]">${s.sprintBest} pts</div>
            </div>
          </div>
        </section>

        <!-- Topic Launch Grid -->
        <section class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold">Procedural Topic Drills</h2>
            <span class="text-xs text-[var(--text-muted)]">Tap any topic for instant adaptive practice</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            ${TOPICS.map((t) => {
              const tStat = s.topics[t.id] || { solved: 0, correct: 0, difficulty: 'easy' };
              const tAcc = tStat.solved > 0 ? Math.round((tStat.correct / tStat.solved) * 100) : null;
              return `
                <button data-start-topic="${t.id}" class="qp-card qp-card-hover p-4 text-left flex flex-col justify-between gap-3">
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-2.5">
                      <span class="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] font-bold flex items-center justify-center text-base border border-[var(--accent)]/30">
                        ${t.icon}
                      </span>
                      <div>
                        <div class="font-bold text-sm sm:text-base">${t.name}</div>
                        <div class="text-[11px] text-[var(--text-muted)]">${t.category}</div>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                      ${tStat.difficulty}
                    </span>
                  </div>
                  <p class="text-xs text-[var(--text-secondary)] leading-relaxed">${t.desc}</p>
                  <div class="flex items-center justify-between text-xs pt-2 border-t border-[var(--border-color)]">
                    <span class="text-[var(--text-muted)]">${tStat.solved} solved</span>
                    <span class="font-semibold ${tAcc === null ? 'text-[var(--text-muted)]' : tAcc >= 75 ? 'text-[var(--success)]' : 'text-[var(--warning)]'}">
                      ${tAcc === null ? 'New' : `${tAcc}% acc`}
                    </span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <!-- Featured Company Mock Strip -->
        <section class="qp-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 class="font-bold text-base">🎯 Placement & Competitive Mock Arena</h3>
            <p class="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              Simulate TCS NQT, Infosys, Accenture, and SSC/Banking exams with strict countdown timers and diagnostic reports.
            </p>
          </div>
          <button id="home-mocks-btn" class="qp-btn-secondary px-4 py-2.5 rounded-xl text-sm font-semibold shrink-0">
            Explore Mock Tests →
          </button>
        </section>
      </div>
    `;

    document.getElementById('hero-sprint-btn')?.addEventListener('click', () => this.navigate('sprint'));
    document.getElementById('hero-practice-btn')?.addEventListener('click', () => this.navigate('practice', { topicId: 'mixed' }));
    document.getElementById('home-mocks-btn')?.addEventListener('click', () => this.navigate('mocks'));
    document.querySelectorAll('[data-start-topic]').forEach((card) => {
      card.addEventListener('click', () => {
        this.navigate('practice', { topicId: card.getAttribute('data-start-topic') });
      });
    });
  }

  // ==================== 2. 60-SECOND SPEED SPRINT ====================
  renderSprintSetup() {
    this.sprintActive = false;
    this.viewEl.innerHTML = `
      <div class="max-w-xl mx-auto qp-card p-6 sm:p-8 text-center space-y-5">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-[var(--warning-soft)] border border-[var(--warning)]/40 flex items-center justify-center text-3xl">
          ⚡
        </div>
        <div class="space-y-1.5">
          <h1 class="text-2xl font-extrabold">60-Second Speed Sprint</h1>
          <p class="text-sm text-[var(--text-secondary)]">
            Solve as many rapid-fire quantitative & reasoning problems as possible in 60 seconds. Consecutive hits build a <strong>2x–4x Combo Multiplier</strong>!
          </p>
        </div>
        <div class="grid grid-cols-3 gap-3 text-left">
          <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <div class="text-[11px] text-[var(--text-muted)]">Base Hit</div>
            <div class="font-bold text-sm text-[var(--success)]">+10 pts</div>
          </div>
          <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <div class="text-[11px] text-[var(--text-muted)]">3+ Streak</div>
            <div class="font-bold text-sm text-[var(--warning)]">2x–4x Bonus</div>
          </div>
          <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <div class="text-[11px] text-[var(--text-muted)]">Your Record</div>
            <div class="font-bold text-sm text-[var(--accent)]">${store.state.sprintBest} pts</div>
          </div>
        </div>
        <button id="begin-sprint-btn" class="qp-btn-primary w-full py-3.5 rounded-xl text-base font-bold">
          Start 60s Countdown Now
        </button>
      </div>
    `;
    document.getElementById('begin-sprint-btn')?.addEventListener('click', () => this.startSprint());
  }

  startSprint() {
    this.sprintActive = true;
    this.sprintScore = 0;
    this.sprintCombo = 0;
    this.sprintSolved = 0;
    this.sprintCorrect = 0;

    this.countdown = new CountdownTimer(
      60,
      (rem) => {
        const timerEl = document.getElementById('sprint-clock');
        const barEl = document.getElementById('sprint-bar');
        if (timerEl) {
          timerEl.textContent = `${rem}s`;
          if (rem <= 10) timerEl.classList.add('text-[var(--danger)]');
        }
        if (barEl) barEl.style.width = `${(rem / 60) * 100}%`;
      },
      () => this.finishSprint()
    );
    this.countdown.start();
    this.nextSprintQuestion();
  }

  nextSprintQuestion() {
    if (!this.sprintActive) return;
    const diff = this.sprintCombo >= 6 ? 'medium' : 'easy';
    const q = generateQuestion('mixed', diff);
    this.currentQuestion = q;
    const mult = Math.min(4, 1 + Math.floor(this.sprintCombo / 3));

    this.viewEl.innerHTML = `
      <div class="max-w-2xl mx-auto space-y-4">
        <div class="qp-card p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div>
                <div class="text-[11px] text-[var(--text-muted)]">SCORE</div>
                <div class="text-xl font-extrabold text-[var(--accent)]">${this.sprintScore}</div>
              </div>
              <div class="px-2.5 py-1 rounded-lg bg-[var(--warning-soft)] border border-[var(--warning)]/40 text-xs font-bold text-[var(--warning)] ${this.sprintCombo >= 3 ? 'combo-pop' : ''}">
                ${mult}x Combo (${this.sprintCombo} streak)
              </div>
            </div>
            <div class="text-right">
              <div class="text-[11px] text-[var(--text-muted)]">TIME LEFT</div>
              <div id="sprint-clock" class="text-2xl font-mono font-extrabold">60s</div>
            </div>
          </div>
          <div class="w-full h-2 rounded-full bg-[var(--bg-primary)] overflow-hidden">
            <div id="sprint-bar" class="h-full bg-[var(--accent)] transition-all duration-300" style="width: 100%"></div>
          </div>
        </div>

        <div class="qp-card p-5 sm:p-6 space-y-5">
          <div class="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span class="font-semibold text-[var(--accent)]">${q.topicName}</span>
            <span>Keys: 1–4 or A–D</span>
          </div>
          <p class="text-base sm:text-lg font-semibold leading-relaxed">${q.question}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${q.options
              .map(
                (opt, idx) => `
              <button data-sprint-opt="${idx}" class="option-btn px-4 py-3 flex items-center gap-3 font-medium text-sm sm:text-base">
                <span class="w-7 h-7 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-center text-xs font-bold shrink-0">
                  ${String.fromCharCode(65 + idx)}
                </span>
                <span>${opt}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-sprint-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = Number(btn.getAttribute('data-sprint-opt'));
        const isCorrect = picked === q.correctIndex;
        this.sprintSolved += 1;

        document.querySelectorAll('[data-sprint-opt]').forEach((b, i) => {
          b.disabled = true;
          if (i === q.correctIndex) b.classList.add('correct');
          else if (i === picked && !isCorrect) b.classList.add('wrong');
        });

        if (isCorrect) {
          this.sprintCorrect += 1;
          this.sprintCombo += 1;
          const bonusMult = Math.min(4, 1 + Math.floor(this.sprintCombo / 3));
          this.sprintScore += 10 * bonusMult;
        } else {
          this.sprintCombo = 0;
        }

        store.recordAttempt(q.topicId, isCorrect, 5, q.targetSeconds);
        this.updateHeaderStats();
        setTimeout(() => this.nextSprintQuestion(), 280);
      });
    });
  }

  finishSprint() {
    this.sprintActive = false;
    const isNewRecord = store.updateSprintBest(this.sprintScore);
    const acc = this.sprintSolved > 0 ? Math.round((this.sprintCorrect / this.sprintSolved) * 100) : 0;

    this.viewEl.innerHTML = `
      <div class="max-w-lg mx-auto qp-card p-6 sm:p-8 text-center space-y-5">
        <div class="text-4xl">${isNewRecord ? '🏆' : '⚡'}</div>
        <div>
          ${isNewRecord ? '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--warning-soft)] text-[var(--warning)]">NEW PERSONAL RECORD!</span>' : ''}
          <h2 class="text-2xl font-extrabold mt-2">Sprint Complete!</h2>
          <p class="text-3xl font-black text-[var(--accent)] mt-1">${this.sprintScore} Points</p>
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <div class="text-xs text-[var(--text-muted)]">Attempted</div>
            <div class="font-bold text-lg">${this.sprintSolved}</div>
          </div>
          <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <div class="text-xs text-[var(--text-muted)]">Accuracy</div>
            <div class="font-bold text-lg text-[var(--success)]">${acc}%</div>
          </div>
          <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <div class="text-xs text-[var(--text-muted)]">Best Score</div>
            <div class="font-bold text-lg text-[var(--warning)]">${store.state.sprintBest}</div>
          </div>
        </div>
        <div class="flex gap-3">
          <button id="sprint-again-btn" class="qp-btn-primary flex-1 py-3 rounded-xl text-sm font-bold">Play Again</button>
          <button id="sprint-home-btn" class="qp-btn-secondary flex-1 py-3 rounded-xl text-sm font-semibold">Home</button>
        </div>
      </div>
    `;
    document.getElementById('sprint-again-btn')?.addEventListener('click', () => this.startSprint());
    document.getElementById('sprint-home-btn')?.addEventListener('click', () => this.navigate('home'));
  }

  // ==================== 3. TOPIC-WISE ADAPTIVE PRACTICE ARENA ====================
  renderPracticeArena(generateNew = true) {
    if (generateNew || !this.currentQuestion) {
      let diff = this.practiceDifficulty;
      if (diff === 'auto') {
        diff = this.practiceTopic === 'mixed'
          ? 'medium'
          : (store.state.topics[this.practiceTopic]?.difficulty || 'easy');
      }
      this.currentQuestion = generateQuestion(this.practiceTopic, diff);
      this.answeredCurrent = false;
      this.selectedOption = null;
      this.stopwatch.reset();
      this.stopwatch.start();
    }

    const q = this.currentQuestion;
    this.viewEl.innerHTML = `
      <div class="max-w-3xl mx-auto space-y-4">
        <!-- Control Bar -->
        <div class="qp-card p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <select id="topic-select" class="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium focus:outline-none focus:border-[var(--accent)]">
              <option value="mixed" ${this.practiceTopic === 'mixed' ? 'selected' : ''}>All Topics (Mixed)</option>
              ${TOPICS.map(
                (t) => `<option value="${t.id}" ${this.practiceTopic === t.id ? 'selected' : ''}>${t.name}</option>`
              ).join('')}
            </select>

            <select id="diff-select" class="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-medium focus:outline-none focus:border-[var(--accent)]">
              <option value="auto" ${this.practiceDifficulty === 'auto' ? 'selected' : ''}>Adaptive Level</option>
              <option value="easy" ${this.practiceDifficulty === 'easy' ? 'selected' : ''}>Easy</option>
              <option value="medium" ${this.practiceDifficulty === 'medium' ? 'selected' : ''}>Medium</option>
              <option value="hard" ${this.practiceDifficulty === 'hard' ? 'selected' : ''}>Hard</option>
            </select>
          </div>

          <!-- Per-Question Stopwatch vs Target -->
          <div class="flex items-center gap-3 text-xs sm:text-sm">
            <div class="px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <span class="text-[var(--text-muted)]">Time: </span>
              <span id="live-q-timer" data-target="${q.targetSeconds}" class="font-mono font-bold text-[var(--accent)]">0s</span>
              <span class="text-[var(--text-muted)]"> / ${q.targetSeconds}s</span>
            </div>
          </div>
        </div>

        <!-- Question Card -->
        <div class="qp-card p-5 sm:p-7 space-y-5">
          <div class="flex items-center justify-between">
            <span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
              ${q.topicName} • ${q.difficulty.toUpperCase()}
            </span>
            <span class="text-[11px] text-[var(--text-muted)] hidden md:inline">Shortcuts: 1-4 Answer • S Scratchpad • Enter Next</span>
          </div>

          <p class="text-base sm:text-lg font-semibold leading-relaxed">${q.question}</p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${q.options
              .map(
                (opt, idx) => `
              <button data-practice-opt="${idx}" class="option-btn px-4 py-3 flex items-center gap-3 font-medium text-sm sm:text-base">
                <span class="w-7 h-7 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-center text-xs font-bold shrink-0">
                  ${String.fromCharCode(65 + idx)}
                </span>
                <span>${opt}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <!-- Feedback & 15-Second Shortcut Drawer -->
          <div id="practice-feedback" class="hidden pt-4 border-t border-[var(--border-color)] space-y-4"></div>
        </div>
      </div>
    `;

    document.getElementById('topic-select')?.addEventListener('change', (e) => {
      this.practiceTopic = e.target.value;
      this.renderPracticeArena(true);
    });
    document.getElementById('diff-select')?.addEventListener('change', (e) => {
      this.practiceDifficulty = e.target.value;
      this.renderPracticeArena(true);
    });

    document.querySelectorAll('[data-practice-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.answeredCurrent) return;
        this.answeredCurrent = true;
        this.stopwatch.pause();
        const elapsed = this.stopwatch.getSeconds();
        const picked = Number(btn.getAttribute('data-practice-opt'));
        const isCorrect = picked === q.correctIndex;

        store.recordAttempt(q.topicId, isCorrect, elapsed, q.targetSeconds);
        this.updateHeaderStats();

        document.querySelectorAll('[data-practice-opt]').forEach((b, i) => {
          b.disabled = true;
          if (i === q.correctIndex) b.classList.add('correct');
          else if (i === picked && !isCorrect) b.classList.add('wrong');
        });

        const speedBadge = elapsed <= q.targetSeconds
          ? `<span class="text-[var(--success)] font-semibold">⚡ Fast (${elapsed}s vs ${q.targetSeconds}s target)</span>`
          : `<span class="text-[var(--warning)] font-semibold">⏳ Time-Trap (${elapsed}s vs ${q.targetSeconds}s target)</span>`;

        const fbEl = document.getElementById('practice-feedback');
        if (fbEl) {
          fbEl.classList.remove('hidden');
          fbEl.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-bold text-base ${isCorrect ? 'text-[var(--success)]' : 'text-[var(--danger)]'}">
                ${isCorrect ? '✓ Correct Answer!' : `✕ Incorrect — Correct is ${String.fromCharCode(65 + q.correctIndex)}`}
              </div>
              <div class="text-xs">${speedBadge}</div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div class="p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 space-y-1">
                <div class="text-xs font-extrabold uppercase tracking-wider text-[var(--accent)]">⚡ 15-Second Exam Shortcut</div>
                <p class="text-xs sm:text-sm leading-relaxed">${q.shortcutTrick}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] space-y-1">
                <div class="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">📘 Standard Formula Method</div>
                <p class="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">${q.standardSteps}</p>
              </div>
            </div>

            <div class="flex justify-end">
              <button id="next-question-btn" class="qp-btn-primary px-6 py-3 rounded-xl text-sm font-bold w-full sm:w-auto">
                Next Question →
              </button>
            </div>
          `;
          document.getElementById('next-question-btn')?.addEventListener('click', () => {
            this.renderPracticeArena(true);
          });
        }
      });
    });
  }

  // ==================== 4. COMPANY MOCK EXAM ARENA ====================
  renderMocksHub() {
    this.viewEl.innerHTML = `
      <div class="space-y-5">
        <div>
          <h1 class="text-2xl font-extrabold">🎯 Company Placement & Exam Simulators</h1>
          <p class="text-sm text-[var(--text-secondary)] mt-1">
            Full timed test environment with question palette, review flags, negative marking rules, and post-test shortcut review.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${COMPANY_MOCKS.map(
            (m) => `
            <div class="qp-card p-5 flex flex-col justify-between gap-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-extrabold uppercase tracking-wider text-[var(--accent)]">${m.company}</span>
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--bg-elevated)] border border-[var(--border-color)]">
                    ${m.badge}
                  </span>
                </div>
                <h2 class="text-lg font-bold">${m.title}</h2>
                <div class="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)] pt-1">
                  <span>📝 ${m.questionsCount} Questions</span>
                  <span>⏱ ${Math.round(m.durationSec / 60)} Mins</span>
                  <span>⚖ Negative: ${m.negativeMark > 0 ? `-${m.negativeMark}` : 'None'}</span>
                </div>
              </div>
              <button data-launch-mock="${m.id}" class="qp-btn-primary w-full py-2.5 rounded-xl text-sm font-bold">
                Start Simulated Test
              </button>
            </div>
          `
          ).join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-launch-mock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mockId = btn.getAttribute('data-launch-mock');
        const cfg = COMPANY_MOCKS.find((m) => m.id === mockId);
        if (cfg) this.startMockExam(cfg);
      });
    });
  }

  startMockExam(config) {
    const questions = generateMockPaper(config);
    this.mockSession = {
      config,
      questions,
      answers: new Array(questions.length).fill(null),
      marked: new Array(questions.length).fill(false),
      qTimes: new Array(questions.length).fill(0),
      currentIndex: 0,
      lastSwitchTime: performance.now()
    };

    this.countdown = new CountdownTimer(
      config.durationSec,
      (rem) => {
        const el = document.getElementById('mock-timer');
        if (el) {
          const mins = String(Math.floor(rem / 60)).padStart(2, '0');
          const secs = String(rem % 60).padStart(2, '0');
          el.textContent = `${mins}:${secs}`;
          if (rem <= 60) el.classList.add('text-[var(--danger)]');
        }
      },
      () => this.submitMockExam()
    );
    this.countdown.start();
    this.renderMockQuestion();
  }

  recordMockTimeSlice() {
    if (!this.mockSession) return;
    const now = performance.now();
    const delta = Math.round((now - this.mockSession.lastSwitchTime) / 1000);
    this.mockSession.qTimes[this.mockSession.currentIndex] += delta;
    this.mockSession.lastSwitchTime = now;
  }

  renderMockQuestion() {
    const s = this.mockSession;
    const idx = s.currentIndex;
    const q = s.questions[idx];
    const picked = s.answers[idx];

    this.viewEl.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <!-- Left/Main Question Panel -->
        <div class="lg:col-span-2 qp-card p-5 sm:p-6 space-y-5">
          <div class="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
            <div>
              <div class="text-xs font-bold text-[var(--accent)]">${s.config.company} Mock</div>
              <div class="text-sm font-semibold">Question ${idx + 1} of ${s.questions.length}</div>
            </div>
            <div class="flex items-center gap-3">
              <div class="px-3 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] font-mono font-bold text-sm" id="mock-timer">
                --:--
              </div>
              <button id="submit-mock-btn" class="px-3.5 py-1.5 rounded-lg bg-[var(--success)] text-white text-xs font-bold">
                Submit Test
              </button>
            </div>
          </div>

          <p class="text-base sm:text-lg font-semibold leading-relaxed">${q.question}</p>

          <div class="grid grid-cols-1 gap-2.5">
            ${q.options
              .map(
                (opt, i) => `
              <button data-mock-opt="${i}" class="option-btn ${picked === i ? 'selected' : ''} px-4 py-3 flex items-center gap-3 text-sm sm:text-base font-medium">
                <span class="w-7 h-7 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-center text-xs font-bold shrink-0">
                  ${String.fromCharCode(65 + i)}
                </span>
                <span>${opt}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-color)]">
            <div class="flex gap-2">
              <button id="mock-mark-btn" class="qp-btn-secondary px-3 py-2 rounded-lg text-xs font-semibold">
                ${s.marked[idx] ? '★ Unmark Review' : '☆ Mark for Review'}
              </button>
              <button id="mock-clear-btn" class="qp-btn-secondary px-3 py-2 rounded-lg text-xs">
                Clear
              </button>
            </div>
            <div class="flex gap-2">
              <button id="mock-prev-btn" class="qp-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold" ${idx === 0 ? 'disabled' : ''}>
                ← Prev
              </button>
              <button id="mock-next-btn" class="qp-btn-primary px-4 py-2 rounded-lg text-xs font-bold">
                ${idx === s.questions.length - 1 ? 'Review / Submit' : 'Save & Next →'}
              </button>
            </div>
          </div>
        </div>

        <!-- Right Question Palette -->
        <div class="qp-card p-4 space-y-3 h-fit">
          <div class="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Question Palette</div>
          <div class="grid grid-cols-5 gap-2">
            ${s.questions
              .map((_, i) => {
                let cls = 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-secondary)]';
                if (s.marked[i]) cls = 'bg-[var(--warning-soft)] border-[var(--warning)] text-[var(--warning)]';
                else if (s.answers[i] !== null) cls = 'bg-[var(--success-soft)] border-[var(--success)] text-[var(--success)]';
                if (i === idx) cls += ' ring-2 ring-[var(--accent)]';
                return `<button data-jump-q="${i}" class="h-9 rounded-lg border text-xs font-bold ${cls}">${i + 1}</button>`;
              })
              .join('')}
          </div>
          <div class="flex flex-wrap gap-3 text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-color)]">
            <span>🟢 Answered</span>
            <span>🟡 Marked</span>
            <span>⚪ Unanswered</span>
          </div>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-mock-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        s.answers[idx] = Number(btn.getAttribute('data-mock-opt'));
        this.renderMockQuestion();
      });
    });

    document.getElementById('mock-mark-btn')?.addEventListener('click', () => {
      s.marked[idx] = !s.marked[idx];
      this.renderMockQuestion();
    });

    document.getElementById('mock-clear-btn')?.addEventListener('click', () => {
      s.answers[idx] = null;
      this.renderMockQuestion();
    });

    document.getElementById('mock-prev-btn')?.addEventListener('click', () => {
      if (idx > 0) {
        this.recordMockTimeSlice();
        s.currentIndex -= 1;
        this.renderMockQuestion();
      }
    });

    document.getElementById('mock-next-btn')?.addEventListener('click', () => {
      this.recordMockTimeSlice();
      if (idx < s.questions.length - 1) {
        s.currentIndex += 1;
        this.renderMockQuestion();
      } else {
        this.submitMockExam();
      }
    });

    document.querySelectorAll('[data-jump-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.recordMockTimeSlice();
        s.currentIndex = Number(btn.getAttribute('data-jump-q'));
        this.renderMockQuestion();
      });
    });

    document.getElementById('submit-mock-btn')?.addEventListener('click', () => this.submitMockExam());
  }

  submitMockExam() {
    if (!this.mockSession) return;
    this.recordMockTimeSlice();
    this.cleanupTimers();

    const s = this.mockSession;
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;

    s.questions.forEach((q, i) => {
      const ans = s.answers[i];
      const spent = Math.max(1, s.qTimes[i]);
      if (ans === null) {
        unattempted++;
      } else if (ans === q.correctIndex) {
        correct++;
        store.recordAttempt(q.topicId, true, spent, q.targetSeconds);
      } else {
        wrong++;
        store.recordAttempt(q.topicId, false, spent, q.targetSeconds);
      }
    });

    const rawScore = Number((correct - wrong * s.config.negativeMark).toFixed(2));
    const maxScore = s.questions.length;
    const pct = Math.max(0, Math.round((rawScore / maxScore) * 100));

    store.saveMockResult({
      company: s.config.company,
      title: s.config.title,
      score: `${rawScore}/${maxScore}`,
      pct
    });
    this.updateHeaderStats();

    this.viewEl.innerHTML = `
      <div class="max-w-3xl mx-auto space-y-5">
        <div class="qp-card p-6 text-center space-y-4">
          <div class="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">${s.config.company} Diagnostic Report</div>
          <h2 class="text-3xl font-black">${rawScore} / ${maxScore} <span class="text-lg font-bold text-[var(--text-secondary)]">(${pct}%)</span></h2>
          <div class="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div class="p-3 rounded-xl bg-[var(--success-soft)] border border-[var(--success)]/30">
              <div class="text-xs text-[var(--text-muted)]">Correct</div>
              <div class="font-bold text-lg text-[var(--success)]">${correct}</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger)]/30">
              <div class="text-xs text-[var(--text-muted)]">Wrong</div>
              <div class="font-bold text-lg text-[var(--danger)]">${wrong}</div>
            </div>
            <div class="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
              <div class="text-xs text-[var(--text-muted)]">Skipped</div>
              <div class="font-bold text-lg">${unattempted}</div>
            </div>
          </div>
          <button id="back-mocks-btn" class="qp-btn-primary px-6 py-2.5 rounded-xl text-sm font-bold">Back to Mock Arena</button>
        </div>

        <!-- Question-by-Question Shortcut Review -->
        <div class="space-y-3">
          <h3 class="font-bold text-base">Detailed Solutions & 15-Second Tricks</h3>
          ${s.questions
            .map((q, i) => {
              const userAns = s.answers[i];
              const status = userAns === null ? 'Skipped' : userAns === q.correctIndex ? 'Correct' : 'Wrong';
              const badgeCls =
                status === 'Correct'
                  ? 'text-[var(--success)] bg-[var(--success-soft)]'
                  : status === 'Wrong'
                    ? 'text-[var(--danger)] bg-[var(--danger-soft)]'
                    : 'text-[var(--text-muted)] bg-[var(--bg-elevated)]';
              return `
              <div class="qp-card p-4 space-y-2.5">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-bold">Q${i + 1}. ${q.topicName} (${s.qTimes[i]}s)</span>
                  <span class="px-2 py-0.5 rounded font-semibold ${badgeCls}">${status}</span>
                </div>
                <p class="text-sm font-medium">${q.question}</p>
                <div class="text-xs text-[var(--success)] font-semibold">
                  Answer: ${q.options[q.correctIndex]} ${userAns !== null && userAns !== q.correctIndex ? `• You picked: ${q.options[userAns]}` : ''}
                </div>
                <div class="p-2.5 rounded-lg bg-[var(--accent-soft)] text-xs">
                  <strong>⚡ Shortcut:</strong> ${q.shortcutTrick}
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    `;

    this.mockSession = null;
    document.getElementById('back-mocks-btn')?.addEventListener('click', () => this.navigate('mocks'));
  }

  // ==================== 5. SPEED & WEAKNESS ANALYTICS ====================
  renderStatsDashboard() {
    const s = store.state;
    const overallAcc = s.totalSolved > 0 ? Math.round((s.totalCorrect / s.totalSolved) * 100) : 0;
    const overallSpeed = s.totalSolved > 0 ? Math.round(s.totalTimeSec / s.totalSolved) : 0;

    this.viewEl.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-extrabold">📊 Speed & Weakness Telemetry</h1>
            <p class="text-sm text-[var(--text-secondary)]">Identifies Time-Trap topics where accuracy is high but solving speed needs 15-second shortcuts.</p>
          </div>
          <button id="reset-stats-btn" class="qp-btn-secondary px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--danger)]">
            Reset Progress
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="qp-card p-4">
            <div class="text-xs text-[var(--text-muted)]">Total Questions</div>
            <div class="text-2xl font-extrabold mt-1">${s.totalSolved}</div>
          </div>
          <div class="qp-card p-4">
            <div class="text-xs text-[var(--text-muted)]">Overall Accuracy</div>
            <div class="text-2xl font-extrabold mt-1 text-[var(--success)]">${overallAcc}%</div>
          </div>
          <div class="qp-card p-4">
            <div class="text-xs text-[var(--text-muted)]">Avg Speed / Q</div>
            <div class="text-2xl font-extrabold mt-1 text-[var(--accent)]">${overallSpeed}s</div>
          </div>
          <div class="qp-card p-4">
            <div class="text-xs text-[var(--text-muted)]">Daily Streak</div>
            <div class="text-2xl font-extrabold mt-1 text-[var(--warning)]">🔥 ${s.streak} days</div>
          </div>
        </div>

        <!-- Topic Diagnostic Table -->
        <div class="qp-card overflow-hidden">
          <div class="px-5 py-3.5 border-b border-[var(--border-color)] font-bold text-sm">
            Topic-by-Topic Speed Diagnostic
          </div>
          <div class="divide-y divide-[var(--border-color)]">
            ${TOPICS.map((t) => {
              const stat = s.topics[t.id] || { solved: 0, correct: 0, totalTime: 0, difficulty: 'easy' };
              const acc = stat.solved > 0 ? Math.round((stat.correct / stat.solved) * 100) : 0;
              const avg = stat.solved > 0 ? Math.round(stat.totalTime / stat.solved) : 0;

              let verdict = 'Untested';
              let verdictCls = 'text-[var(--text-muted)] bg-[var(--bg-elevated)]';
              if (stat.solved > 0) {
                if (acc >= 75 && avg <= 35) {
                  verdict = '⚡ Exam Ready';
                  verdictCls = 'text-[var(--success)] bg-[var(--success-soft)]';
                } else if (acc >= 75 && avg > 35) {
                  verdict = '⏳ Accurate but Slow';
                  verdictCls = 'text-[var(--warning)] bg-[var(--warning-soft)]';
                } else {
                  verdict = '🎯 Needs Practice';
                  verdictCls = 'text-[var(--danger)] bg-[var(--danger-soft)]';
                }
              }

              return `
                <div class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div class="font-bold text-sm">${t.name} <span class="text-xs font-normal text-[var(--text-muted)]">(${stat.difficulty})</span></div>
                    <div class="text-xs text-[var(--text-secondary)] mt-0.5">
                      Solved: ${stat.solved} • Accuracy: ${acc}% • Avg Time: ${avg}s
                    </div>
                  </div>
                  <div class="flex items-center gap-2.5">
                    <span class="px-2.5 py-1 rounded-lg text-xs font-semibold ${verdictCls}">${verdict}</span>
                    <button data-drill-topic="${t.id}" class="qp-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold">
                      Drill →
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-drill-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.navigate('practice', { topicId: btn.getAttribute('data-drill-topic') });
      });
    });

    document.getElementById('reset-stats-btn')?.addEventListener('click', () => {
      if (confirm('Reset all local progress, streaks, and speed analytics?')) {
        store.resetAll();
        this.updateHeaderStats();
        this.renderStatsDashboard();
      }
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new QuantPulseApp();
});

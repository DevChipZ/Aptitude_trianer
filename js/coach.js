// Webby — Friendly 8-Legged Cyber-Weaver Spider Coach (Zero-dependency animated SVG + reactive quips)

const QUIPS = {
  home: [
    "Hey! I'm Webby—I spin 15-second shortcut webs so you don't get stuck in 3-minute math traps!",
    "Campus placing & yearly passed-out squad: grab 2 cheat cards first, then hit the 60s Sprint!",
    "Tap my legs or hit 'Tip ⚡' anytime for a fast placement shortcut.",
  ],
  cheats: [
    "Look for the Trigger Clue first—once you spot the pattern, the shortcut web snaps into place!",
    "Tap 'Practice Cheat Now' on any card to test the trick on fresh numbers right away.",
  ],
  topics: [
    "Chain 3 fast answers under target time and I'll boost the stage difficulty!",
    "Need rough work? Hit 'Rough Pad' (or press S on desktop) to sketch ratios cleanly.",
  ],
  mocks: [
    "Boss Run tip: lock in fast points early, skip slow traps, and watch -0.25 negative marking if toggled on!",
  ],
  stats: [
    "Any topic marked 'Time-Trap' means you know the concept—just use the 15s cheat web to go faster!",
  ],
  arenaStart: [
    "Clock's live! Spot elimination clues before doing heavy arithmetic.",
    "Beat the target seconds to charge your combo multiplier!",
  ],
  correctFast: [
    "Web-sniped! Under target time with clean accuracy! 🕸️⚡",
    "Lightning fast! That's real placement-round speed!",
    "Combo spinning higher! Keep locking in those fast hits!",
  ],
  correctSlow: [
    "Right answer! Check the Cheat Code box below to cut that solve time way down next time.",
    "Accuracy nailed! Now try the 15-second shortcut trick on the next one.",
  ],
  wrong: [
    "No worries—even master weavers miss a thread! Check the 15-Second Cheat Code below.",
    "Read the Trigger Clue in the solution drawer and you'll catch it next round!",
  ],
  sprintHit: [
    "SNAP! Combo climbing! 🕸️",
    "Fast web-strike! Next!",
    "Clean hit—keep rolling!",
  ],
  sprintMiss: [
    "Thread snapped—combo reset! Stay sharp on the next one!",
  ],
  tapped: [
    "Spider Tip: Two items sold at the same SP with +X% and -X% = ALWAYS (X²/100)% net loss!",
    "Spider Tip: 37.5% = 3/8 and 62.5% = 5/8. Convert to fractions first to save 20+ seconds!",
    "Spider Tip: In Coding-Decoding, check the 1st and last letters first to knock out 3 options fast!",
    "Spider Tip: Cancel opposite North/South & East/West steps first, then spot (3,4,5) or (6,8,10) triplets!",
    "Spider Tip: CP : MP = (100 - Discount%) : (100 + Profit%). Skip intermediate SP equations!",
  ],
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class SpiderCoach {
  constructor() {
    this.mood = 'idle'; // 'idle' | 'hyped' | 'thinking' | 'oops'
    this.tipIndex = 0;
    this.bubbleEl = null;
    this.speechEl = null;
    this.moodTagEl = null;
    this.avatarWrapEl = null;
    this.mouthEl = null;
    this.mount();
  }

  mount() {
    const wrapper = document.createElement('div');
    wrapper.id = 'spider-coach-dock';
    wrapper.className = 'fixed bottom-20 md:bottom-6 right-3 sm:right-6 z-40 flex items-end gap-2.5 max-w-[335px] sm:max-w-sm pointer-events-none select-none';

    wrapper.innerHTML = `
      <!-- Speech Bubble -->
      <div id="spider-bubble" class="pointer-events-auto relative rounded-2xl rounded-br-sm border border-sky-500/40 bg-white/95 dark:bg-navycard/95 backdrop-blur-md px-3.5 py-2.5 shadow-2xl text-xs leading-relaxed text-slate-800 dark:text-slate-100 transition-all duration-200">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span id="spider-mood-tag" class="text-[10px] font-black uppercase tracking-wider text-sky-600 dark:text-electric">🕷️ WEBBY • CHEAT SPIDER</span>
          <div class="flex items-center gap-1">
            <button id="spider-next-tip-btn" class="px-1.5 py-0.5 rounded bg-sky-500/15 hover:bg-sky-500/25 text-sky-600 dark:text-electric text-[10px] font-bold" title="Ask Webby for a Cheat Tip">
              Tip ⚡
            </button>
            <button id="spider-min-btn" class="px-1.5 py-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-[10px] font-bold" title="Minimize Speech Bubble">
              –
            </button>
          </div>
        </div>
        <p id="spider-speech-text" class="font-medium">${QUIPS.home[0]}</p>
      </div>

      <!-- Friendly 8-Legged Cyber-Weaver Spider ("Webby") -->
      <button id="spider-avatar-btn" class="pointer-events-auto shrink-0 w-20 h-20 sm:w-24 sm:h-24 relative group focus:outline-none" title="Tap Webby for a 15-second shortcut tip!">
        <div id="spider-avatar-anim" class="spider-creature spider-idle w-full h-full flex items-center justify-center">
          <svg viewBox="0 0 140 120" class="w-full h-full drop-shadow-[0_10px_22px_rgba(56,189,248,0.32)]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="spiderShellGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#38bdf8" />
                <stop offset="55%" stop-color="#2563eb" />
                <stop offset="100%" stop-color="#1e1b4b" />
              </linearGradient>
              <linearGradient id="spiderAccentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#f59e0b" />
                <stop offset="100%" stop-color="#fbbf24" />
              </linearGradient>
            </defs>

            <!-- Subtle Silk Thread Above -->
            <line x1="70" y1="0" x2="70" y2="26" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="3 3" />

            <!-- 4 Left Articulated Legs -->
            <g class="spider-legs-left">
              <path d="M 46 56 Q 22 30 12 44 Q 24 54 44 62" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M 44 65 Q 16 54 8 70 Q 22 74 43 72" fill="none" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M 45 75 Q 18 78 12 95 Q 26 92 47 82" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M 50 83 Q 30 98 26 112 Q 38 104 54 88" fill="none" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
            </g>

            <!-- 4 Right Articulated Legs -->
            <g class="spider-legs-right">
              <path d="M 94 56 Q 118 30 128 44 Q 116 54 96 62" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M 96 65 Q 124 54 132 70 Q 118 74 97 72" fill="none" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M 95 75 Q 122 78 128 95 Q 114 92 93 82" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M 90 83 Q 110 98 114 112 Q 102 104 86 88" fill="none" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
            </g>

            <!-- Plump Friendly Spider Thorax & Abdomen -->
            <ellipse cx="70" cy="66" rx="28" ry="25" fill="url(#spiderShellGrad)" stroke="#7dd3fc" stroke-width="2" />

            <!-- Golden Hourglass / Cyber Chevron Badge on Back/Chest -->
            <polygon points="70,74 62,82 78,82" fill="url(#spiderAccentGrad)" />
            <polygon points="70,84 63,77 77,77" fill="url(#spiderAccentGrad)" />

            <!-- Friendly Expressive Eyes (Blink & react) -->
            <g class="spider-eyes">
              <circle cx="58" cy="56" r="8.5" fill="#ffffff" />
              <circle cx="59.5" cy="56" r="4.2" fill="#05070e" />
              <circle cx="61" cy="54" r="1.6" fill="#ffffff" />

              <circle cx="82" cy="56" r="8.5" fill="#ffffff" />
              <circle cx="80.5" cy="56" r="4.2" fill="#05070e" />
              <circle cx="82" cy="54" r="1.6" fill="#ffffff" />

              <!-- Cute Mini Upper Side Eyes -->
              <circle cx="47" cy="63" r="3" fill="#fde047" />
              <circle cx="93" cy="63" r="3" fill="#fde047" />
            </g>

            <!-- Friendly Smile / Mood Mouth -->
            <path id="spider-mouth" d="M 60 69 Q 70 76 80 69" fill="none" stroke="#fef08a" stroke-width="2.8" stroke-linecap="round" />
          </svg>
        </div>
      </button>
    `;

    document.body.appendChild(wrapper);
    this.bubbleEl = document.getElementById('spider-bubble');
    this.speechEl = document.getElementById('spider-speech-text');
    this.moodTagEl = document.getElementById('spider-mood-tag');
    this.avatarWrapEl = document.getElementById('spider-avatar-anim');
    this.mouthEl = document.getElementById('spider-mouth');

    document.getElementById('spider-avatar-btn').addEventListener('click', () => {
      this.bubbleEl.classList.remove('hidden');
      const tip = QUIPS.tapped[this.tipIndex % QUIPS.tapped.length];
      this.tipIndex += 1;
      this.say(tip, 'hyped', '🕸️ WEBBY • CHEAT DROP');
    });

    document.getElementById('spider-next-tip-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const tip = QUIPS.tapped[this.tipIndex % QUIPS.tapped.length];
      this.tipIndex += 1;
      this.say(tip, 'hyped', '🕸️ WEBBY • CHEAT DROP');
    });

    document.getElementById('spider-min-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.bubbleEl.classList.add('hidden');
    });
  }

  setMood(mood) {
    this.mood = mood;
    this.avatarWrapEl.classList.remove('spider-idle', 'spider-hyped', 'spider-oops', 'spider-thinking');
    this.avatarWrapEl.classList.add(`spider-${mood}`);

    if (mood === 'hyped') {
      this.mouthEl.setAttribute('d', 'M 58 68 Q 70 79 82 68 Z');
      this.mouthEl.setAttribute('fill', '#fef08a');
    } else if (mood === 'oops') {
      this.mouthEl.setAttribute('d', 'M 60 72 Q 65 68 70 72 T 80 72');
      this.mouthEl.setAttribute('fill', 'none');
    } else if (mood === 'thinking') {
      this.mouthEl.setAttribute('d', 'M 66 71 A 4 3.5 0 1 0 74 71 A 4 3.5 0 1 0 66 71');
      this.mouthEl.setAttribute('fill', '#fef08a');
    } else {
      this.mouthEl.setAttribute('d', 'M 60 69 Q 70 76 80 69');
      this.mouthEl.setAttribute('fill', 'none');
    }
  }

  say(text, mood = 'idle', tag = '🕷️ WEBBY • CHEAT SPIDER') {
    this.bubbleEl.classList.remove('hidden');
    this.moodTagEl.textContent = tag;
    this.speechEl.textContent = text;
    this.setMood(mood);

    this.bubbleEl.classList.remove('scale-100');
    this.bubbleEl.classList.add('scale-[1.03]');
    setTimeout(() => {
      this.bubbleEl.classList.remove('scale-[1.03]');
      this.bubbleEl.classList.add('scale-100');
    }, 180);
  }

  onViewChange(viewName) {
    if (viewName === 'home') this.say(pick(QUIPS.home), 'idle', '🕷️ WEBBY • ARCADE GUIDE');
    else if (viewName === 'cheats') this.say(pick(QUIPS.cheats), 'hyped', '🕸️ WEBBY • CHEAT DOJO');
    else if (viewName === 'topics') this.say(pick(QUIPS.topics), 'thinking', '🧠 WEBBY • STAGE COACH');
    else if (viewName === 'mocks') this.say(pick(QUIPS.mocks), 'thinking', '🎯 WEBBY • BOSS RUNS');
    else if (viewName === 'stats') this.say(pick(QUIPS.stats), 'idle', '📊 WEBBY • TELEMETRY');
  }

  onArenaStart(mode) {
    if (mode === 'sprint') {
      this.say("60 seconds on the clock! Chain fast hits to charge 4x combo! 🕸️⚡", 'hyped', '🔥 WEBBY • SPRINT');
    } else {
      this.say(pick(QUIPS.arenaStart), 'thinking', '⏱️ WEBBY • CLOCK WATCH');
    }
  }

  onAnswer({ isCorrect, isFast, mode, combo }) {
    if (mode === 'sprint') {
      if (isCorrect) {
        this.say(`${pick(QUIPS.sprintHit)} (${combo}x streak)`, 'hyped', '⚡ WEBBY • COMBO!');
      } else {
        this.say(pick(QUIPS.sprintMiss), 'oops', '🕸️ WEBBY • RESET');
      }
      return;
    }

    if (isCorrect && isFast) {
      this.say(pick(QUIPS.correctFast), 'hyped', '🏆 WEBBY • SPEED HIT!');
    } else if (isCorrect) {
      this.say(pick(QUIPS.correctSlow), 'thinking', '🐢 WEBBY • CHEAT HINT');
    } else {
      this.say(pick(QUIPS.wrong), 'oops', '💡 WEBBY • CHECK BELOW');
    }
  }
}

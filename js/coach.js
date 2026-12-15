// Pip — Original Pocket Cyber-Goggle Lab Gremlin Coach (Zero-dependency animated SVG + reactive quips)

const QUIPS = {
  home: [
    "Yo! Tap me anytime for a 10-second placement cheat code!",
    "Campus & passed-out squad: learn 2 cheat cards before running the 60s Sprint!",
    "Don't do 3-minute school equations—let's snipe options in 15 seconds.",
  ],
  cheats: [
    "Spot the Trigger Clue first! Once you see it, the formula takes 5 seconds.",
    "Read the cheat, then hit 'Practice Cheat Now' to lock it into muscle memory!",
  ],
  topics: [
    "Solve 3 questions faster than the target clock and I'll level up the stage!",
    "Use the Rough Pad (S key) for quick ratio splits.",
  ],
  mocks: [
    "Boss Run rules: skip 90-second traps, grab easy marks first, watch negative marking!",
  ],
  stats: [
    "Any topic flagged 'Time-Trap' means your accuracy is good—you just need the cheat code!",
  ],
  arenaStart: [
    "Clock's ticking! Look for option elimination before calculating everything.",
    "Beat the target seconds for bonus XP and combo charge!",
  ],
  correctFast: [
    "BOOM! Faster than the placement cutoff clock! ⚡",
    "Clean snipe! That's 15-second cheat code speed right there!",
    "Combo charged! Keep that pace and recruiters won't know what hit 'em!",
  ],
  correctSlow: [
    "Right answer—now check the green Cheat Code box below to cut that time in half!",
    "Accuracy locked! Next one, use the shortcut trick to beat the target clock.",
  ],
  wrong: [
    "No stress—read the 15-Second Cheat Code below so that trap never catches you twice!",
    "Shake it off! Check the Trigger Clue in the solution drawer.",
  ],
  sprintHit: [
    "ZAP! Keep chaining! 🔥",
    "Speed demon mode! Next!",
    "Clean hit! Don't blink!",
  ],
  sprintMiss: [
    "Combo reset—stay cool, eyes on the numbers!",
  ],
  tapped: [
    "Cheat Tip: For ±X% at the same selling price, it's ALWAYS (X²/100)% loss!",
    "Cheat Tip: Memorize 3/8 = 37.5% and 5/8 = 62.5%—saves 20 seconds every test!",
    "Cheat Tip: In Coding-Decoding, check ONLY the first and last letters first!",
    "Cheat Tip: Cancel opposite North/South and East/West walks before using Pythagoras!",
    "Cheat Tip: CP : MP = (100 - Discount%) : (100 + Profit%). One line, zero algebra!",
  ],
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class PipCoach {
  constructor() {
    this.mood = 'idle'; // 'idle' | 'hyped' | 'thinking' | 'oops'
    this.tipIndex = 0;
    this.muted = false;
    this.container = null;
    this.bubbleEl = null;
    this.moodTagEl = null;
    this.avatarWrapEl = null;
    this.mount();
  }

  mount() {
    const wrapper = document.createElement('div');
    wrapper.id = 'pip-coach-dock';
    wrapper.className = 'fixed bottom-20 md:bottom-6 right-3 sm:right-6 z-40 flex items-end gap-2.5 max-w-[330px] sm:max-w-sm pointer-events-none select-none';

    wrapper.innerHTML = `
      <!-- Speech Bubble -->
      <div id="pip-bubble" class="pointer-events-auto relative rounded-2xl rounded-br-sm border border-sky-500/40 bg-white/95 dark:bg-navycard/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl text-xs leading-relaxed text-slate-800 dark:text-slate-100 transition-all duration-200">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span id="pip-mood-tag" class="text-[10px] font-black uppercase tracking-wider text-sky-600 dark:text-electric">🤖 PIP • POCKET COACH</span>
          <div class="flex items-center gap-1">
            <button id="pip-next-tip-btn" class="px-1.5 py-0.5 rounded bg-sky-500/15 hover:bg-sky-500/25 text-sky-600 dark:text-electric text-[10px] font-bold" title="Ask Pip for a Cheat Tip">
              Tip ⚡
            </button>
            <button id="pip-min-btn" class="px-1.5 py-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-[10px] font-bold" title="Minimize Speech Bubble">
              –
            </button>
          </div>
        </div>
        <p id="pip-speech-text" class="font-medium">${QUIPS.home[0]}</p>
      </div>

      <!-- Animated Pill-Shaped Cyber-Goggle Gremlin ("Pip") -->
      <button id="pip-avatar-btn" class="pointer-events-auto shrink-0 w-16 h-20 sm:w-20 sm:h-24 relative group focus:outline-none" title="Tap Pip for a quick shortcut tip!">
        <div id="pip-avatar-anim" class="pip-creature pip-idle w-full h-full flex items-center justify-center">
          <svg viewBox="0 0 120 145" class="w-full h-full drop-shadow-[0_10px_20px_rgba(56,189,248,0.35)]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="pipBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fde047" />
                <stop offset="65%" stop-color="#f59e0b" />
                <stop offset="100%" stop-color="#d97706" />
              </linearGradient>
              <linearGradient id="pipSuitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#0284c7" />
                <stop offset="100%" stop-color="#1e3a8a" />
              </linearGradient>
            </defs>

            <!-- Antenna Bolt -->
            <line x1="60" y1="8" x2="60" y2="22" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" />
            <circle class="pip-antenna-glow" cx="60" cy="7" r="5" fill="#38bdf8" />

            <!-- Little Arms -->
            <path class="pip-arm-left" d="M 24 84 Q 8 74 12 60" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round" />
            <path class="pip-arm-right" d="M 96 84 Q 112 74 108 60" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round" />

            <!-- Little Boots -->
            <ellipse cx="46" cy="133" rx="10" ry="6" fill="#0f172a" />
            <ellipse cx="74" cy="133" rx="10" ry="6" fill="#0f172a" />

            <!-- Pill Capsule Body -->
            <rect x="24" y="20" width="72" height="108" rx="36" fill="url(#pipBodyGrad)" stroke="#fef08a" stroke-width="2" />

            <!-- Cyber Tech Overalls / Jumpsuit -->
            <path d="M 24 86 L 96 86 L 96 96 C 96 116 80 128 60 128 C 40 128 24 116 24 96 Z" fill="url(#pipSuitGrad)" />
            <rect x="44" y="92" width="32" height="18" rx="5" fill="#0b1224" stroke="#38bdf8" stroke-width="1.5" />
            <text x="60" y="104" text-anchor="middle" fill="#38bdf8" font-size="9" font-weight="bold" font-family="monospace">15s⚡</text>

            <!-- Goggle Strap -->
            <rect x="21" y="47" width="78" height="11" rx="4" fill="#1e293b" />

            <!-- Twin Asymmetric Cyber Goggles -->
            <circle cx="46" cy="53" r="16" fill="#0f172a" stroke="#94a3b8" stroke-width="4" />
            <circle cx="75" cy="53" r="14" fill="#0f172a" stroke="#38bdf8" stroke-width="3.5" />

            <!-- Eyes (Blink & react) -->
            <g class="pip-eyes">
              <circle cx="46" cy="53" r="8" fill="#ffffff" />
              <circle cx="48" cy="53" r="4" fill="#05070e" />
              <circle cx="49.5" cy="51" r="1.5" fill="#ffffff" />

              <circle cx="75" cy="53" r="7" fill="#e0f2fe" />
              <circle cx="74" cy="53" r="3.5" fill="#0284c7" />
              <circle cx="75.5" cy="51" r="1.3" fill="#ffffff" />
            </g>

            <!-- Mouth Expression (changes by mood via JS) -->
            <path id="pip-mouth" d="M 48 74 Q 60 82 72 74" fill="none" stroke="#451a03" stroke-width="3.5" stroke-linecap="round" />
          </svg>
        </div>
      </button>
    `;

    document.body.appendChild(wrapper);
    this.container = wrapper;
    this.bubbleEl = document.getElementById('pip-bubble');
    this.speechEl = document.getElementById('pip-speech-text');
    this.moodTagEl = document.getElementById('pip-mood-tag');
    this.avatarWrapEl = document.getElementById('pip-avatar-anim');
    this.mouthEl = document.getElementById('pip-mouth');

    document.getElementById('pip-avatar-btn').addEventListener('click', () => {
      this.bubbleEl.classList.remove('hidden');
      const tip = QUIPS.tapped[this.tipIndex % QUIPS.tapped.length];
      this.tipIndex += 1;
      this.say(tip, 'hyped', '⚡ PIP CHEAT DROP');
    });

    document.getElementById('pip-next-tip-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const tip = QUIPS.tapped[this.tipIndex % QUIPS.tapped.length];
      this.tipIndex += 1;
      this.say(tip, 'hyped', '⚡ PIP CHEAT DROP');
    });

    document.getElementById('pip-min-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.bubbleEl.classList.add('hidden');
    });
  }

  setMood(mood) {
    this.mood = mood;
    this.avatarWrapEl.classList.remove('pip-idle', 'pip-hyped', 'pip-oops', 'pip-thinking');
    this.avatarWrapEl.classList.add(`pip-${mood}`);

    if (mood === 'hyped') {
      // Big open excited grin
      this.mouthEl.setAttribute('d', 'M 45 72 Q 60 87 75 72 Z');
      this.mouthEl.setAttribute('fill', '#451a03');
    } else if (mood === 'oops') {
      // Wavy squiggle mouth
      this.mouthEl.setAttribute('d', 'M 47 77 Q 54 72 60 77 T 73 77');
      this.mouthEl.setAttribute('fill', 'none');
    } else if (mood === 'thinking') {
      // Small concentrated o
      this.mouthEl.setAttribute('d', 'M 55 75 A 5 4 0 1 0 65 75 A 5 4 0 1 0 55 75');
      this.mouthEl.setAttribute('fill', '#451a03');
    } else {
      // Friendly smirk
      this.mouthEl.setAttribute('d', 'M 48 74 Q 60 82 72 74');
      this.mouthEl.setAttribute('fill', 'none');
    }
  }

  say(text, mood = 'idle', tag = '🤖 PIP • POCKET COACH') {
    this.bubbleEl.classList.remove('hidden');
    this.moodTagEl.textContent = tag;
    this.speechEl.textContent = text;
    this.setMood(mood);

    // Pop animation on bubble
    this.bubbleEl.classList.remove('scale-100');
    this.bubbleEl.classList.add('scale-[1.03]');
    setTimeout(() => {
      this.bubbleEl.classList.remove('scale-[1.03]');
      this.bubbleEl.classList.add('scale-100');
    }, 180);
  }

  onViewChange(viewName) {
    if (viewName === 'home') this.say(pick(QUIPS.home), 'idle', '🤖 PIP • ARCADE GUIDE');
    else if (viewName === 'cheats') this.say(pick(QUIPS.cheats), 'hyped', '📖 PIP • CHEAT DOJO');
    else if (viewName === 'topics') this.say(pick(QUIPS.topics), 'thinking', '🧠 PIP • STAGE COACH');
    else if (viewName === 'mocks') this.say(pick(QUIPS.mocks), 'thinking', '🎯 PIP • BOSS BRIEFING');
    else if (viewName === 'stats') this.say(pick(QUIPS.stats), 'idle', '📊 PIP • TELEMETRY');
  }

  onArenaStart(mode) {
    if (mode === 'sprint') {
      this.say("60 seconds on the clock! Chain fast answers for 4x combo! ⚡", 'hyped', '🔥 PIP • SPRINT MODE');
    } else {
      this.say(pick(QUIPS.arenaStart), 'thinking', '⏱️ PIP • WATCHING CLOCK');
    }
  }

  onAnswer({ isCorrect, isFast, mode, combo }) {
    if (mode === 'sprint') {
      if (isCorrect) {
        this.say(`${pick(QUIPS.sprintHit)} (${combo}x streak)`, 'hyped', '⚡ PIP • COMBO!');
      } else {
        this.say(pick(QUIPS.sprintMiss), 'oops', '💥 PIP • RESET');
      }
      return;
    }

    if (isCorrect && isFast) {
      this.say(pick(QUIPS.correctFast), 'hyped', '🏆 PIP • SPEED BONUS!');
    } else if (isCorrect) {
      this.say(pick(QUIPS.correctSlow), 'thinking', '🐢 PIP • CHECK CHEAT');
    } else {
      this.say(pick(QUIPS.wrong), 'oops', '💡 PIP • HINT BELOW');
    }
  }
}

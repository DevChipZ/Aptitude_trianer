const QUIPS = {
  home: [
    "Hey! I'm Webby—I hang right below the header and spin 15-second shortcut webs!",
    "Campus placing & yearly passed-out squad: grab 2 cheat cards first, then run 60s Sprint!",
    "Tap me or hit 'Next Tip' anytime for a fast placement shortcut."
  ],
  cheats: [
    "Spot the Trigger Clue first! Once you see it, the 15s cheat code takes seconds.",
    "Hit 'Practice Cheat Now' on any card to test the shortcut on fresh numbers!"
  ],
  topics: [
    "Solve 3 questions under target seconds and I'll level up the stage!",
    "Tap 'Rough Pad' (or press S) whenever you want quick rough work."
  ],
  mocks: [
    "Boss Run tip: grab quick points early and toggle -0.25 negative marking for real exam feel!"
  ],
  stats: [
    "Any topic marked 'Time-Trap' means you know the concept—just use the cheat trick to speed up!"
  ],
  arenaStart: [
    "Clock's ticking! Look for elimination clues before heavy math.",
    "Beat target seconds for speed XP and combo charge!"
  ],
  correctFast: [
    "Web-sniped! Under target time with clean accuracy! ⚡🕸️",
    "Super fast! That's real placement-round speed!",
    "Combo spinning higher! Keep locking in fast answers!"
  ],
  correctSlow: [
    "Correct! Check the green Cheat Code box below to cut that time down next time.",
    "Accuracy nailed! Try the 15-second shortcut on the next one."
  ],
  wrong: [
    "No stress—check the 15-Second Cheat Code below so that trap won't get you again!",
    "Read the Trigger Clue in the solution drawer and bounce right back!"
  ],
  sprintHit: ["SNAP! Combo climbing! ⚡", "Fast web-strike! Next!", "Clean hit—keep rolling!"],
  sprintMiss: ["Thread snapped—combo reset! Stay sharp!"],
  tapped: [
    "Cheat Tip: Same selling price + one +X% gain & one -X% loss = ALWAYS (X²/100)% net loss!",
    "Cheat Tip: 37.5% = 3/8 and 62.5% = 5/8. Swap to fractions first to save 20+ seconds!",
    "Cheat Tip: In Coding-Decoding, check the 1st and last letters first to eliminate options fast!",
    "Cheat Tip: Cancel opposite North/South & East/West steps first, then spot (3,4,5) or (6,8,10)!",
    "Cheat Tip: CP : MP = (100 - Discount%) : (100 + Profit%). One ratio line, zero algebra!"
  ]
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class SpiderCoach {
  constructor() {
    this.tipIndex = 0;
    this.mount();
  }

  mount() {
    const wrapper = document.createElement('div');
    wrapper.id = 'webby-header-web';
    wrapper.className = 'fixed top-16 right-4 sm:right-8 z-40 flex flex-col items-end pointer-events-none select-none';

    wrapper.innerHTML = `
      <div class="mr-7 sm:mr-9 flex flex-col items-center">
        <div class="w-0.5 h-6 sm:h-8 bg-gradient-to-b from-amber-400 via-emerald-400/80 to-amber-300 opacity-85"></div>
        <button id="webby-spider-btn" class="pointer-events-auto relative group focus:outline-none" title="Tap Webby for a 15-second cheat code!">
          <div id="webby-swing-box" class="webby-hang webby-idle relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white dark:bg-stone-900 border-2 border-amber-400/80 shadow-xl p-1 flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 140 120" class="w-full h-full">
              <g stroke="#78350f" stroke-width="5" stroke-linecap="round" fill="none">
                <path d="M 46 56 Q 20 32 10 46" />
                <path d="M 44 65 Q 14 56 6 72" />
                <path d="M 45 75 Q 16 80 10 96" />
                <path d="M 50 83 Q 28 98 24 112" />
                <path d="M 94 56 Q 120 32 130 46" />
                <path d="M 96 65 Q 126 56 134 72" />
                <path d="M 95 75 Q 124 80 130 96" />
                <path d="M 90 83 Q 112 98 116 112" />
              </g>
              <g stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round" fill="none">
                <path d="M 32 42 L 24 37" />
                <path d="M 28 63 L 18 61" />
                <path d="M 108 42 L 116 37" />
                <path d="M 112 63 L 122 61" />
              </g>
              <line x1="58" y1="42" x2="50" y2="27" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />
              <circle cx="49" cy="26" r="4" fill="#38bdf8" />
              <line x1="82" y1="42" x2="90" y2="27" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />
              <circle cx="91" cy="26" r="4" fill="#38bdf8" />
              <ellipse cx="70" cy="66" rx="28" ry="25" fill="#44403c" stroke="#f59e0b" stroke-width="2.5" />
              <ellipse cx="52" cy="66" rx="7" ry="4.5" fill="#fb7185" opacity="0.75" />
              <ellipse cx="88" cy="66" rx="7" ry="4.5" fill="#fb7185" opacity="0.75" />
              <circle cx="58" cy="56" r="8.5" fill="#ffffff" />
              <circle cx="59.5" cy="56" r="4.3" fill="#0c0a09" />
              <circle cx="61" cy="54" r="1.7" fill="#ffffff" />
              <circle cx="82" cy="56" r="8.5" fill="#ffffff" />
              <circle cx="80.5" cy="56" r="4.3" fill="#0c0a09" />
              <circle cx="82" cy="54" r="1.7" fill="#ffffff" />
              <path id="spider-mouth" d="M 61 70 Q 70 77 79 70" fill="none" stroke="#fde68a" stroke-width="2.8" stroke-linecap="round" />
            </svg>
          </div>
          <span class="block text-center mt-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 shadow">
            Webby • Tip ⚡
          </span>
        </button>
      </div>

      <div id="webby-bubble" class="pointer-events-auto mt-2 max-w-[270px] sm:max-w-xs rounded-2xl border border-emerald-500/35 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl text-xs leading-relaxed text-stone-800 dark:text-stone-100 transition-all duration-200">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span id="webby-mood-tag" class="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">🕸️ WEBBY • HANGING COACH</span>
          <div class="flex items-center gap-1">
            <button id="webby-next-tip-btn" class="px-1.5 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">Next Tip</button>
            <button id="webby-min-btn" class="px-1.5 py-0.5 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 text-[10px] font-bold">–</button>
          </div>
        </div>
        <p id="webby-speech-text" class="font-medium">${QUIPS.home[0]}</p>
      </div>
    `;

    document.body.appendChild(wrapper);
    this.hangEl = document.getElementById('webby-swing-box');
    this.bubbleEl = document.getElementById('webby-bubble');
    this.speechEl = document.getElementById('webby-speech-text');
    this.moodTagEl = document.getElementById('webby-mood-tag');

    const dropTip = () => {
      this.bubbleEl.classList.remove('hidden');
      const tip = QUIPS.tapped[this.tipIndex % QUIPS.tapped.length];
      this.tipIndex += 1;
      this.say(tip, 'hyped', '⚡ WEBBY • CHEAT DROP');
    };

    document.getElementById('webby-spider-btn').addEventListener('click', dropTip);
    document.getElementById('webby-next-tip-btn').addEventListener('click', (e) => { e.stopPropagation(); dropTip(); });
    document.getElementById('webby-min-btn').addEventListener('click', (e) => { e.stopPropagation(); this.bubbleEl.classList.add('hidden'); });
  }

  setMood(mood) {
    this.hangEl.classList.remove('webby-idle', 'webby-hyped', 'webby-oops', 'webby-thinking');
    this.hangEl.classList.add(`webby-${mood}`);
  }

  say(text, mood = 'idle', tag = '🕸️ WEBBY • HANGING COACH') {
    this.bubbleEl.classList.remove('hidden');
    this.moodTagEl.textContent = tag;
    this.speechEl.textContent = text;
    this.setMood(mood);
  }

  onViewChange(viewName) {
    if (viewName === 'home') this.say(pick(QUIPS.home), 'idle', '🕸️ WEBBY • LEARN HUB');
    else if (viewName === 'cheats') this.say(pick(QUIPS.cheats), 'hyped', '📖 WEBBY • CHEAT DOJO');
    else if (viewName === 'topics') this.say(pick(QUIPS.topics), 'thinking', '🧠 WEBBY • STAGES');
    else if (viewName === 'mocks') this.say(pick(QUIPS.mocks), 'thinking', '🎯 WEBBY • BOSS RUNS');
    else if (viewName === 'stats') this.say(pick(QUIPS.stats), 'idle', '📊 WEBBY • PROGRESS');
  }

  onArenaStart(mode) {
    if (mode === 'sprint') this.say("60 seconds! Chain fast hits to spin up 4x combo! ⚡", 'hyped', '🔥 WEBBY • SPRINT');
    else this.say(pick(QUIPS.arenaStart), 'thinking', '⏱️ WEBBY • CLOCK WATCH');
  }

  onAnswer({ isCorrect, isFast, mode, combo }) {
    if (mode === 'sprint') {
      if (isCorrect) this.say(`${pick(QUIPS.sprintHit)} (${combo}x streak)`, 'hyped', '⚡ WEBBY • COMBO!');
      else this.say(pick(QUIPS.sprintMiss), 'oops', '🕸️ WEBBY • RESET');
      return;
    }
    if (isCorrect && isFast) this.say(pick(QUIPS.correctFast), 'hyped', '🏆 WEBBY • SPEED HIT!');
    else if (isCorrect) this.say(pick(QUIPS.correctSlow), 'thinking', '🐢 WEBBY • CHEAT HINT');
    else this.say(pick(QUIPS.wrong), 'oops', '💡 WEBBY • CHECK BELOW');
  }
}

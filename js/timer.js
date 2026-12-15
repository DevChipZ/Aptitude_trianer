export class ArenaTimer {
  constructor({ onQuestionTick, onGlobalTick, onGlobalEnd }) {
    this.onQuestionTick = onQuestionTick;
    this.onGlobalTick = onGlobalTick;
    this.onGlobalEnd = onGlobalEnd;
    this.qStartMs = 0;
    this.qElapsedSec = 0;
    this.qInterval = null;
    this.globalRemainingSec = 0;
    this.globalInterval = null;
  }

  startQuestion() {
    this.stopQuestion();
    this.qStartMs = performance.now();
    this.qElapsedSec = 0;
    this.onQuestionTick?.(0);
    this.qInterval = setInterval(() => {
      this.qElapsedSec = Math.floor((performance.now() - this.qStartMs) / 1000);
      this.onQuestionTick?.(this.qElapsedSec);
    }, 250);
  }

  stopQuestion() {
    if (this.qInterval) {
      clearInterval(this.qInterval);
      this.qInterval = null;
    }
    if (this.qStartMs > 0) {
      this.qElapsedSec = Math.max(1, Math.round((performance.now() - this.qStartMs) / 1000));
    }
    return this.qElapsedSec;
  }

  startGlobal(totalSeconds) {
    this.stopGlobal();
    this.globalRemainingSec = totalSeconds;
    this.onGlobalTick?.(this.globalRemainingSec);
    this.globalInterval = setInterval(() => {
      this.globalRemainingSec -= 1;
      if (this.globalRemainingSec <= 0) {
        this.globalRemainingSec = 0;
        this.onGlobalTick?.(0);
        this.stopGlobal();
        this.onGlobalEnd?.();
      } else {
        this.onGlobalTick?.(this.globalRemainingSec);
      }
    }, 1000);
  }

  stopGlobal() {
    if (this.globalInterval) {
      clearInterval(this.globalInterval);
      this.globalInterval = null;
    }
  }

  stopAll() {
    this.stopQuestion();
    this.stopGlobal();
  }
}

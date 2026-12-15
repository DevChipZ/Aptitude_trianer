export class QuestionStopwatch {
  constructor(onTick) {
    this.onTick = onTick;
    this.elapsedMs = 0;
    this.running = false;
    this.lastStart = 0;
    this.intervalId = null;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastStart = performance.now();
    this.intervalId = setInterval(() => {
      const now = performance.now();
      const total = this.elapsedMs + (now - this.lastStart);
      if (this.onTick) this.onTick(Math.floor(total / 1000));
    }, 250);
  }

  pause() {
    if (!this.running) return;
    this.elapsedMs += performance.now() - this.lastStart;
    this.running = false;
    clearInterval(this.intervalId);
  }

  reset() {
    this.pause();
    this.elapsedMs = 0;
    if (this.onTick) this.onTick(0);
  }

  getSeconds() {
    const total = this.running
      ? this.elapsedMs + (performance.now() - this.lastStart)
      : this.elapsedMs;
    return Math.max(1, Math.round(total / 1000));
  }
}

export class CountdownTimer {
  constructor(totalSeconds, onTick, onExpire) {
    this.remaining = totalSeconds;
    this.onTick = onTick;
    this.onExpire = onExpire;
    this.intervalId = null;
  }

  start() {
    this.stop();
    if (this.onTick) this.onTick(this.remaining);
    this.intervalId = setInterval(() => {
      this.remaining -= 1;
      if (this.onTick) this.onTick(Math.max(0, this.remaining));
      if (this.remaining <= 0) {
        this.stop();
        if (this.onExpire) this.onExpire();
      }
    }, 1000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

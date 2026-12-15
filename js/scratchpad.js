export class Scratchpad {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.drawing = false;
    this.penColor = '#38bdf8';
    this.bindEvents();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.lineWidth = 2.5;
    this.ctx.strokeStyle = this.penColor;
  }

  setColor(color) {
    this.penColor = color;
    this.ctx.strokeStyle = color;
  }

  clear() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.ctx.clearRect(0, 0, rect.width, rect.height);
  }

  getPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.drawing = true;
      const pos = this.getPos(e);
      this.ctx.beginPath();
      this.ctx.moveTo(pos.x, pos.y);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.drawing) return;
      const pos = this.getPos(e);
      this.ctx.strokeStyle = this.penColor;
      this.ctx.lineTo(pos.x, pos.y);
      this.ctx.stroke();
    });
    const endDraw = () => { this.drawing = false; };
    this.canvas.addEventListener('pointerup', endDraw);
    this.canvas.addEventListener('pointerleave', endDraw);
  }
}

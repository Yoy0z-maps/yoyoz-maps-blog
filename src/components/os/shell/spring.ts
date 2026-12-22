/** A damped spring, solved exactly for each step, so it runs the same at any frame rate and can change course at any time. */
export class Spring {
  target: number;
  velocity = 0;

  constructor(public value: number) {
    this.target = value;
  }

  jump(value: number) {
    this.value = this.target = value;
    this.velocity = 0;
  }

  /** Moves the target and the value together, so only what is left of an earlier movement keeps springing. */
  carry(target: number) {
    this.value += target - this.target;
    this.target = target;
  }

  /** `response` is one undamped swing in ms. With a damping of 1 it never overshoots by itself. */
  step(dt: number, response: number, damping: number) {
    const w = (2 * Math.PI) / response;
    const x = this.value - this.target;
    const v = this.velocity;
    if (damping >= 1) {
      const c = v + w * x;
      const decay = Math.exp(-w * dt);
      this.value = this.target + (x + c * dt) * decay;
      this.velocity = (v - w * c * dt) * decay;
      return;
    }
    const wd = w * Math.sqrt(1 - damping * damping);
    const b = (v + damping * w * x) / wd;
    const decay = Math.exp(-damping * w * dt);
    const cos = Math.cos(wd * dt);
    const sin = Math.sin(wd * dt);
    this.value = this.target + decay * (x * cos + b * sin);
    this.velocity = decay * ((b * wd - damping * w * x) * cos - (x * wd + damping * w * b) * sin);
  }

  settled(precision: number) {
    return Math.abs(this.value - this.target) < precision && Math.abs(this.velocity) * 40 < precision;
  }
}

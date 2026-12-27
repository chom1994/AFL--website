/* A small neural network (144 inputs, 14 hidden, 1 output) that really trains on drawn X-rays. */
{
const S = 12, D = S * S, HID = 14, r = Math.random, gauss = () => r() + r() + r() + r() - 2;
/* clinic 0: new scanner, bright and clean. clinic 1: old scanner, dim and noisy. */
const xray = (clinic, decay) => {
  const v = new Float32Array(D), cx = 5.5 + gauss() * .3, spot = [3.4 + r() * 4.2, 3 + r() * 2.6], R = 1.25 + r() * .7;
  for (let i = 0; i < D; i++) {
    const x = i % S, y = i / S | 0, dx = Math.abs(x - cx);
    let p = y < 7 ? (dx < 4.3 - (y < 2 ? 1 : 0) && y > 0 ? .85 : .08) : (dx > .8 && dx < 3.9 - (y - 7) * .35 ? .62 : .1);
    if (decay && Math.hypot(x - spot[0], y - spot[1]) < R) p *= .25;
    v[i] = clinic ? p * .5 + .04 + gauss() * .035 : p + gauss() * .04;
  }
  return v;
};
class Net {
  constructor() { this.w = Float32Array.from({ length: D * HID }, () => gauss() * .12); this.b = new Float32Array(HID); this.o = Float32Array.from({ length: HID }, () => gauss() * .5); this.c = 0; this.h = new Float32Array(HID); this.m = new Float32Array(D * HID); this.mo = new Float32Array(HID); this.seen = 0; }
  run(x) { let s = this.c; for (let j = 0; j < HID; j++) { let a = this.b[j]; for (let i = 0; i < D; i++) a += this.w[j * D + i] * (x[i] - .35); this.h[j] = Math.tanh(a); s += this.h[j] * this.o[j]; } return 1 / (1 + Math.exp(-s)); }
  learn(x, y, lr = this.seen < 900 ? .02 : .005) { const e = this.run(x) - y; for (let j = 0; j < HID; j++) { const g = e * this.o[j] * (1 - this.h[j] ** 2); this.mo[j] = .8 * this.mo[j] + e * this.h[j]; this.o[j] -= lr * this.mo[j]; this.b[j] -= lr * g; for (let i = 0, k = j * D; i < D; i++, k++) { this.m[k] = .8 * this.m[k] + g * (x[i] - .35); this.w[k] -= lr * this.m[k]; } } this.c -= lr * e; this.seen++; }
}
const score = (n, set) => set.filter(([x, y]) => (n.run(x) > .5) === !!y).length / set.length;
window.DecayNet = { Net, xray, score, S };
}

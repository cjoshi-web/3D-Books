// Standalone GSAP-grade easing & choreography helpers (Zero external CDN)
// Powers juicy elastic pop-outs, back-overshoot squash-and-stretch, and silky camera glides.

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function easeOutCubic(t) {
  const k = 1 - clamp01(t);
  return 1 - k * k * k;
}

export function easeInCubic(t) {
  const k = clamp01(t);
  return k * k * k;
}

export function easeInOutCubic(t) {
  const k = clamp01(t);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

export function easeOutQuart(t) {
  const k = 1 - clamp01(t);
  return 1 - k * k * k * k;
}

export function easeOutExpo(t) {
  const k = clamp01(t);
  return k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
}

export function easeInOutSine(t) {
  return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
}

// Joyful Pixar-style pop overshoot (matches GSAP back.out)
export function easeOutBack(t, overshoot = 1.85) {
  const k = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + overshoot * Math.pow(k - 1, 2);
}

// Subtle pull-back anticipation before hiding (matches GSAP back.in)
export function easeInBack(t, overshoot = 1.4) {
  const k = clamp01(t);
  const c3 = overshoot + 1;
  return c3 * k * k * k - overshoot * k * k;
}

// Lively toy/storybook spring pop (matches GSAP elastic.out(1, 0.52))
export function easeOutElastic(t, amplitude = 1, period = 0.48) {
  const k = clamp01(t);
  if (k === 0 || k === 1) return k;
  const s = (period / (2 * Math.PI)) * Math.asin(1 / Math.max(1, amplitude));
  return amplitude * Math.pow(2, -10 * k) * Math.sin(((k - s) * (2 * Math.PI)) / period) + 1;
}

// Critically/underdamped numeric spring step for responsive interactive bounces
export function stepSpring(state, target, stiffness, damping, dt) {
  const force = (target - state.val) * stiffness;
  state.vel = (state.vel + force * dt) * Math.exp(-damping * dt);
  state.val += state.vel * dt;
  return state.val;
}

// Volume-preserving squash-and-stretch curve from normalized pop progress
export function popScale(progress, elastic = false) {
  if (progress <= 0.001) return { sx: 0.001, sy: 0.001, sz: 0.001 };
  const s = elastic ? easeOutElastic(progress, 1, 0.54) : easeOutBack(progress, 1.9);
  const clampedS = Math.max(0.001, s);
  // Gentle vertical stretch on rise, widening subtly on settle
  const stretch = Math.sin(clamp01(progress) * Math.PI) * 0.14;
  return {
    sx: clampedS * (1 - stretch * 0.32),
    sy: clampedS * (1 + stretch),
    sz: clampedS * (1 - stretch * 0.32)
  };
}

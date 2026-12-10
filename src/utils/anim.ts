export function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number) {
  const sampleCurveX = (t: number) =>
    ((1 - 3 * p2x + 3 * p1x) * t + (3 * p2x - 6 * p1x)) * t * t + 3 * p1x * t;
  const sampleCurveY = (t: number) =>
    ((1 - 3 * p2y + 3 * p1y) * t + (3 * p2y - 6 * p1y)) * t * t + 3 * p1y * t;
  const sampleDerivativeX = (t: number) =>
    (3 * (1 - 3 * p2x + 3 * p1x) * t + 2 * (3 * p2x - 6 * p1x)) * t + 3 * p1x;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const xEst = sampleCurveX(t) - x;
      if (Math.abs(xEst) < 1e-5) break;
      const d = sampleDerivativeX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= xEst / d;
    }
    return sampleCurveY(Math.max(0, Math.min(1, t)));
  };
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const seg = (t: number, start: number, end: number) =>
  end <= start ? (t >= start ? 1 : 0) : clamp01((t - start) / (end - start));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// Studio easing curves (no linear, no generic default ease)
export const easeOut = cubicBezier(0.22, 1, 0.36, 1);
export const easeInOut = cubicBezier(0.45, 0, 0.55, 1);
export const power3InOut = cubicBezier(0.65, 0, 0.35, 1);
export const power2In = cubicBezier(0.55, 0.05, 0.68, 0.53);
export const power4Out = cubicBezier(0.16, 1, 0.3, 1);

export function expoOut(x: number): number {
  const p = clamp01(x);
  return p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
}

export function backOut(x: number, overshoot = 1.6): number {
  const p = clamp01(x);
  const c1 = overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
}

export function elasticOut(x: number): number {
  const p = clamp01(x);
  if (p === 0 || p === 1) return p;
  const c4 = (2 * Math.PI) / 3.2;
  return Math.pow(2, -9 * p) * Math.sin((p * 9 - 0.75) * c4) + 1;
}

/**
 * Hero slam entrance with 3-frame damped micro-shake on impact.
 */
export function slamWithShake(
  t: number,
  startSec: number,
  durSec = 0.38,
  ampPx = 5
): { scale: number; opacity: number; shakeX: number; shakeY: number } {
  const p = seg(t, startSec, startSec + durSec);
  const s = lerp(1.75, 1, power4Out(p));
  const opacity = clamp01(p * 3.5);
  const impactT = t - (startSec + durSec * 0.75);
  let shakeX = 0;
  let shakeY = 0;
  if (impactT > 0 && impactT < 0.16) {
    const decay = 1 - impactT / 0.16;
    shakeX = Math.sin(impactT * 110) * ampPx * decay;
    shakeY = Math.cos(impactT * 95) * (ampPx * 0.6) * decay;
  }
  return { scale: s, opacity, shakeX, shakeY };
}

/**
 * Anticipation (slight dip 0.96) + spring overshoot settle (1.05 -> 1.0).
 */
export function anticipatePop(t: number, startSec: number, durSec = 0.52): number {
  const p = seg(t, startSec, startSec + durSec);
  if (p <= 0) return 0;
  if (p < 0.18) {
    return lerp(0.84, 0.95, easeOut(p / 0.18));
  }
  return lerp(0.95, 1, backOut((p - 0.18) / 0.82, 1.8));
}

/**
 * Slow continuous camera push-in during holds (eliminates dead frames).
 */
export function cameraPush(
  t: number,
  startSec: number,
  endSec: number,
  fromScale = 1,
  toScale = 1.045
): number {
  return lerp(fromScale, toScale, easeInOut(seg(t, startSec, endSec)));
}

/**
 * Staggered entrance + clean exit window (exit faster than entrance).
 */
export function windowOpacity(
  t: number,
  enterStart: number,
  enterEnd: number,
  exitStart: number,
  exitEnd: number
): number {
  const enter = easeOut(seg(t, enterStart, enterEnd));
  const exit = power2In(seg(t, exitStart, exitEnd));
  return clamp01(enter * (1 - exit));
}

/**
 * Flash-through-white beat transition opacity pulse.
 */
export function flashPulse(t: number, centerSec: number, widthSec = 0.24): number {
  const dist = Math.abs(t - centerSec);
  if (dist >= widthSec * 0.5) return 0;
  return (1 - dist / (widthSec * 0.5)) * 0.55;
}

/**
 * Type-on helper (~14 chars/sec) with deterministic blinking caret.
 */
export function typeOnText(
  text: string,
  t: number,
  startSec: number,
  charsPerSec = 16
): { visible: string; showCaret: boolean } {
  const elapsed = Math.max(0, t - startSec);
  const count = Math.min(text.length, Math.floor(elapsed * charsPerSec));
  const done = count >= text.length;
  const blink = Math.floor(elapsed * 3) % 2 === 0;
  return {
    visible: text.slice(0, count),
    showCaret: t >= startSec && (!done || blink),
  };
}

/**
 * Deterministic seeded PRNG (never Math.random() inside renders).
 */
export function seededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function lerpColor(hexA: string, hexB: string, t: number): string {
  const p = clamp01(t);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, p));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, p));
  const bl = Math.round(lerp(a & 255, b & 255, p));
  return `rgb(${r}, ${g}, ${bl})`;
}

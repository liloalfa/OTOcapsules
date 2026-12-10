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

// Studio spring & expressive motion curves (no linear, no generic default ease)
export const springBezierOut = cubicBezier(0.22, 1.28, 0.36, 1);
export const expressiveInOut = cubicBezier(0.65, 0, 0.35, 1);
export const power3InOut = cubicBezier(0.65, 0, 0.35, 1);
export const power4Out = cubicBezier(0.16, 1, 0.3, 1);
export const power3In = cubicBezier(0.55, 0.055, 0.675, 0.19);

/** Canonical spring configuration requested for all UI card entrances */
export const UI_SPRING = {
  mass: 0.8,
  stiffness: 220,
  damping: 24,
  overshoot: 0.02, // 2% overshoot
} as const;

/** Internal element cascade stagger: 45ms */
export const UI_STAGGER_SEC = 0.045;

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
 * Exact damped harmonic oscillator ODE solver for spring physics:
 *   mass = 0.8, stiffness = 220, damping = 24
 *   -> omega0 = sqrt(220 / 0.8) = 16.583 rad/s
 *   -> zeta   = 24 / (2 * sqrt(0.8 * 220)) = 0.9045
 *   -> omegad = omega0 * sqrt(1 - zeta^2) = 7.071 rad/s
 * Initial velocity v0 calibrated so normalized output reaches 1.02 (+2% overshoot)
 * before settling cleanly to 1.00.
 */
export function solveSpring2Pct(
  elapsedSec: number,
  initialVelocity = 19.0,
  mass: number = UI_SPRING.mass,
  stiffness: number = UI_SPRING.stiffness,
  damping: number = UI_SPRING.damping
): number {
  if (elapsedSec <= 0) return 0;
  if (elapsedSec >= 0.85) return 1;
  const omega0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(mass * stiffness));
  const decay = Math.exp(-zeta * omega0 * elapsedSec);
  if (zeta < 1) {
    const omegad = omega0 * Math.sqrt(1 - zeta * zeta);
    const b = (zeta * omega0 - initialVelocity) / omegad;
    return 1 - decay * (Math.cos(omegad * elapsedSec) + b * Math.sin(omegad * elapsedSec));
  }
  const b = zeta * omega0 - initialVelocity;
  return 1 - decay * (1 + b * elapsedSec);
}

/**
 * UI card entrance using (mass: 0.8, stiffness: 220, damping: 24) spring
 * with a calibrated 2% scale overshoot (0.90 -> 1.02 -> 1.00) and 45ms internal stagger:
 *   +0ms   container enters
 *   +45ms  title reveals via vertical clip-path
 *   +90ms  internal content item 1
 *   +135ms internal content item 2
 * Plus simulated cursor click compression to scale(0.96) + border flash.
 */
export interface SpringCardCascadeState {
  visible: boolean;
  opacity: number;
  scale: number;
  translateY: number;
  titleClipP: number; // 0..1 vertical clip-path progress (stagger +45ms)
  titleOffsetY: number;
  inner1P: number; // stagger +90ms
  inner2P: number; // stagger +135ms
  clickScale: number; // 1.0 -> 0.96 -> 1.02 -> 1.0 on click
  borderFlash: number; // 0..1 border highlight pulse on click
}

export function springCardCascade(
  t: number,
  startSec: number,
  clickAtSec?: number
): SpringCardCascadeState {
  const dt = t - startSec;
  if (dt <= 0) {
    return {
      visible: false,
      opacity: 0,
      scale: 0.9,
      translateY: 26,
      titleClipP: 0,
      titleOffsetY: 18,
      inner1P: 0,
      inner2P: 0,
      clickScale: 1,
      borderFlash: 0,
    };
  }

  // Spring ODE for scale (v0=32.5 -> 0.90 + 0.10*p peaks at 1.020 = +2% overshoot)
  const scaleSpring = solveSpring2Pct(dt, 32.5);
  const posSpring = solveSpring2Pct(dt, 19.0); // peaks at 1.020
  const opacity = clamp01(solveSpring2Pct(dt * 1.45, 19.0));

  // Stagger +45ms for vertical clip-path title reveal
  const titleDt = dt - UI_STAGGER_SEC;
  const titleClipP = titleDt > 0 ? clamp01(solveSpring2Pct(titleDt, 19.0)) : 0;
  const titleOffsetY = titleDt > 0 ? lerp(18, 0, solveSpring2Pct(titleDt, 19.0)) : 18;

  // Stagger +90ms & +135ms for inner elements
  const inner1Dt = dt - UI_STAGGER_SEC * 2;
  const inner2Dt = dt - UI_STAGGER_SEC * 3;
  const inner1P = inner1Dt > 0 ? solveSpring2Pct(inner1Dt, 19.0) : 0;
  const inner2P = inner2Dt > 0 ? solveSpring2Pct(inner2Dt, 19.0) : 0;

  // Simulated cursor click response: scale(0.96) press + spring release + border flash
  let clickScale = 1;
  let borderFlash = 0;
  if (clickAtSec !== undefined && t >= clickAtSec) {
    const cdt = t - clickAtSec;
    if (cdt < 0.14) {
      // Press down quickly into scale(0.96) using spring snap
      const pressP = solveSpring2Pct(cdt * 2.2, 16.0);
      clickScale = lerp(1, 0.96, clamp01(pressP));
    } else if (cdt < 0.72) {
      // Release back from 0.96 with spring (mass 0.8, stiffness 220, damping 24)
      const relP = solveSpring2Pct(cdt - 0.14, 19.0);
      clickScale = lerp(0.96, 1, relP);
    }

    // Border flash ("destello en el borde") peaks rapidly then fades over 0.65s
    if (cdt < 0.68) {
      const rise = clamp01(solveSpring2Pct(cdt * 3.2, 18.0));
      const fall = clamp01(1 - Math.pow(cdt / 0.68, 1.4));
      borderFlash = cdt < 0.1 ? rise : fall;
    }
  }

  return {
    visible: opacity > 0.005,
    opacity,
    scale: lerp(0.9, 1, scaleSpring) * clickScale,
    translateY: lerp(26, 0, posSpring),
    titleClipP,
    titleOffsetY,
    inner1P,
    inner2P,
    clickScale,
    borderFlash,
  };
}

/**
 * Convenience spring progress (0 -> 1.02 -> 1.0) using mass=0.8, stiffness=220, damping=24.
 */
export function springAt(t: number, startSec: number): number {
  return solveSpring2Pct(t - startSec, 19.0);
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
 * Anticipation (slight dip 0.96) + spring overshoot settle (1.02 -> 1.0).
 */
export function anticipatePop(t: number, startSec: number, durSec = 0.52): number {
  const p = seg(t, startSec, startSec + durSec);
  if (p <= 0) return 0;
  if (p < 0.18) {
    return lerp(0.84, 0.95, springBezierOut(p / 0.18));
  }
  return lerp(0.95, 1, solveSpring2Pct((p - 0.18) * durSec, 28.0));
}

/**
 * Slow continuous camera push-in during holds (expressive cubic-bezier, non-linear).
 */
export function cameraPush(
  t: number,
  startSec: number,
  endSec: number,
  fromScale = 1,
  toScale = 1.045
): number {
  return lerp(fromScale, toScale, expressiveInOut(seg(t, startSec, endSec)));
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
  const enter = power4Out(seg(t, enterStart, enterEnd));
  const exit = power3In(seg(t, exitStart, exitEnd));
  return clamp01(enter * (1 - exit));
}

/**
 * Flash-through-white beat transition opacity pulse (non-linear power curve).
 */
export function flashPulse(t: number, centerSec: number, widthSec = 0.24): number {
  const dist = Math.abs(t - centerSec);
  if (dist >= widthSec * 0.5) return 0;
  return Math.pow(1 - dist / (widthSec * 0.5), 1.6) * 0.55;
}

/**
 * Type-on helper (~16 chars/sec) with deterministic blinking caret.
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

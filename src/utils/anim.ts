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

export const easeOut = cubicBezier(0.22, 1, 0.36, 1);
export const easeInOut = cubicBezier(0.45, 0, 0.55, 1);

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const seg = (t: number, start: number, end: number) =>
  end <= start ? (t >= start ? 1 : 0) : clamp01((t - start) / (end - start));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export function lerpColor(hexA: string, hexB: string, t: number): string {
  const p = clamp01(t);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, p));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, p));
  const bl = Math.round(lerp(a & 255, b & 255, p));
  return `rgb(${r}, ${g}, ${bl})`;
}

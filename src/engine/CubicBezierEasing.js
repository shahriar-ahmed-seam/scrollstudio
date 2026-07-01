/**
 * CubicBezierEasing — High-performance cubic-bézier easing engine.
 *
 * Attempt to reproduce the browser-native cubic-bezier() timing function
 * used in CSS transitions.  Given control points (x1, y1, x2, y2) and
 * a progress value t ∈ [0, 1], resolves the corresponding eased output.
 *
 * Uses Newton-Raphson iteration with a pre-sampled LUT for fast convergence.
 *
 * Built-in presets mirror the CSS specification:
 *   ease, ease-in, ease-out, ease-in-out, linear
 * Plus cinematic / editorial presets used in scroll-driven storytelling.
 */

const NEWTON_ITERATIONS = 8;
const NEWTON_MIN_SLOPE = 0.001;
const SUBDIVISION_PRECISION = 0.0000001;
const SUBDIVISION_MAX_ITERATIONS = 12;
const TABLE_SIZE = 11;
const SAMPLE_STEP = 1.0 / (TABLE_SIZE - 1);

// ─── Helpers ────────────────────────────────────────────────────────────────
function A(a1, a2) { return 1.0 - 3.0 * a2 + 3.0 * a1; }
function B(a1, a2) { return 3.0 * a2 - 6.0 * a1; }
function C(a1)     { return 3.0 * a1; }

/** Evaluate cubic polynomial at t */
function calcBezier(t, a1, a2) {
  return ((A(a1, a2) * t + B(a1, a2)) * t + C(a1)) * t;
}

/** First derivative at t */
function getSlope(t, a1, a2) {
  return 3.0 * A(a1, a2) * t * t + 2.0 * B(a1, a2) * t + C(a1);
}

/** Binary subdivision fallback */
function binarySubdivide(x, a, b, mX1, mX2) {
  let currentX, currentT;
  let i = 0;
  do {
    currentT = a + (b - a) / 2.0;
    currentX = calcBezier(currentT, mX1, mX2) - x;
    if (currentX > 0.0) {
      b = currentT;
    } else {
      a = currentT;
    }
  } while (Math.abs(currentX) > SUBDIVISION_PRECISION && ++i < SUBDIVISION_MAX_ITERATIONS);
  return currentT;
}

/** Newton-Raphson refinement */
function newtonRaphsonIterate(x, guessT, mX1, mX2) {
  for (let i = 0; i < NEWTON_ITERATIONS; ++i) {
    const currentSlope = getSlope(guessT, mX1, mX2);
    if (currentSlope === 0.0) return guessT;
    const currentX = calcBezier(guessT, mX1, mX2) - x;
    guessT -= currentX / currentSlope;
  }
  return guessT;
}

// ─── Main Class ─────────────────────────────────────────────────────────────
export class CubicBezierEasing {
  /**
   * @param {number} x1  Control-point 1 x  (0–1)
   * @param {number} y1  Control-point 1 y  (can exceed 0–1 for overshoot)
   * @param {number} x2  Control-point 2 x  (0–1)
   * @param {number} y2  Control-point 2 y
   */
  constructor(x1, y1, x2, y2) {
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;

    // Pre-compute sample table for fast LUT lookup
    this._sampleTable = new Float32Array(TABLE_SIZE);
    for (let i = 0; i < TABLE_SIZE; ++i) {
      this._sampleTable[i] = calcBezier(i * SAMPLE_STEP, x1, x2);
    }
  }

  /**
   * Resolve eased value for input progress.
   * @param {number} x  Progress 0-1
   * @returns {number}  Eased output (may exceed 0-1 with overshoot curves)
   */
  solve(x) {
    if (x === 0) return 0;
    if (x === 1) return 1;
    if (this.x1 === this.y1 && this.x2 === this.y2) return x; // linear

    const t = this._getTForX(x);
    return calcBezier(t, this.y1, this.y2);
  }

  _getTForX(x) {
    // Find section in LUT
    let intervalStart = 0.0;
    let currentSample = 1;
    const lastSample = TABLE_SIZE - 1;

    for (; currentSample !== lastSample && this._sampleTable[currentSample] <= x; ++currentSample) {
      intervalStart += SAMPLE_STEP;
    }
    --currentSample;

    // Interpolate within section
    const dist = (x - this._sampleTable[currentSample]) /
                 (this._sampleTable[currentSample + 1] - this._sampleTable[currentSample]);
    const guessForT = intervalStart + dist * SAMPLE_STEP;

    const initialSlope = getSlope(guessForT, this.x1, this.x2);
    if (initialSlope >= NEWTON_MIN_SLOPE) {
      return newtonRaphsonIterate(x, guessForT, this.x1, this.x2);
    } else if (initialSlope === 0.0) {
      return guessForT;
    } else {
      return binarySubdivide(x, intervalStart, intervalStart + SAMPLE_STEP, this.x1, this.x2);
    }
  }

  /** CSS-style string representation */
  toString() {
    return `cubic-bezier(${this.x1}, ${this.y1}, ${this.x2}, ${this.y2})`;
  }

  toArray() {
    return [this.x1, this.y1, this.x2, this.y2];
  }
}

// ─── Preset Library ─────────────────────────────────────────────────────────
export const EasingPresets = {
  // CSS Standard
  linear:       new CubicBezierEasing(0.0,  0.0,  1.0,  1.0),
  ease:         new CubicBezierEasing(0.25, 0.1,  0.25, 1.0),
  easeIn:       new CubicBezierEasing(0.42, 0.0,  1.0,  1.0),
  easeOut:      new CubicBezierEasing(0.0,  0.0,  0.58, 1.0),
  easeInOut:    new CubicBezierEasing(0.42, 0.0,  0.58, 1.0),

  // Material Design
  standard:     new CubicBezierEasing(0.4,  0.0,  0.2,  1.0),
  decelerate:   new CubicBezierEasing(0.0,  0.0,  0.2,  1.0),
  accelerate:   new CubicBezierEasing(0.4,  0.0,  1.0,  1.0),

  // Cinematic / Editorial (great for scroll-driven stories)
  dramaticIn:   new CubicBezierEasing(0.7,  0.0,  0.84, 0.0),
  dramaticOut:  new CubicBezierEasing(0.16, 1.0,  0.3,  1.0),
  smooth:       new CubicBezierEasing(0.45, 0.05, 0.55, 0.95),
  snap:         new CubicBezierEasing(0.0,  1.0,  0.5,  1.0),
  springy:      new CubicBezierEasing(0.175, 0.885, 0.32, 1.275),
  bounceOut:    new CubicBezierEasing(0.34, 1.56, 0.64, 1.0),

  // Scroll-specific
  scrollReveal: new CubicBezierEasing(0.0,  0.0,  0.15, 1.0),
  scrollFade:   new CubicBezierEasing(0.33, 0.0,  0.67, 1.0),
  parallax:     new CubicBezierEasing(0.0,  0.0,  1.0,  1.0),  // linear, labelled for clarity
  typewriter:   new CubicBezierEasing(0.0,  0.9,  0.1,  1.0),
};

/**
 * Convenience factory from a CSS string, e.g. "cubic-bezier(0.42, 0, 0.58, 1)"
 */
export function parseCubicBezier(str) {
  if (typeof str !== 'string') return EasingPresets.ease;
  
  const presetMap = {
    'linear': EasingPresets.linear,
    'ease': EasingPresets.ease,
    'ease-in': EasingPresets.easeIn,
    'ease-out': EasingPresets.easeOut,
    'ease-in-out': EasingPresets.easeInOut,
  };
  if (presetMap[str]) return presetMap[str];

  const match = str.match(/cubic-bezier\(\s*([\d.]+)\s*,\s*([\d.e-]+)\s*,\s*([\d.]+)\s*,\s*([\d.e-]+)\s*\)/);
  if (match) {
    return new CubicBezierEasing(
      parseFloat(match[1]),
      parseFloat(match[2]),
      parseFloat(match[3]),
      parseFloat(match[4])
    );
  }
  return EasingPresets.ease;
}

export default CubicBezierEasing;

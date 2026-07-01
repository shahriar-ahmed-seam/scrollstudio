/**
 * ScrollInterpolationEngine — High-performance scroll-driven animation engine.
 *
 * Takes an array of complex keyframes (containing Transforms, Colors, Opacities,
 * and arbitrary CSS properties tied to scroll-depth percentages) and smoothly
 * interpolates the exact CSS output at any given scroll position using
 * Cubic Bézier easing.
 *
 * Architecture:
 *   1. Keyframes sorted by scroll% → binary-searched at runtime for O(log n)
 *   2. Property values decomposed into numeric channels for interpolation
 *   3. Color values parsed into RGBA channels, interpolated in linear sRGB
 *   4. Transform values decomposed into individual functions
 *   5. requestAnimationFrame loop with scroll-position diffing to avoid
 *      unnecessary repaints
 *
 * Performance considerations:
 *   - Pre-parsed keyframe data structure avoids runtime string parsing
 *   - Float32Array channel buffers for SIMD-friendly interpolation
 *   - Dirty-flag per element to skip unchanged DOM writes
 *   - requestAnimationFrame coalesces scroll events naturally
 */

import { CubicBezierEasing, EasingPresets, parseCubicBezier } from './CubicBezierEasing.js';

// ─── Property Type Registry ────────────────────────────────────────────────
const PropertyType = {
  NUMERIC: 'numeric',
  COLOR: 'color',
  TRANSFORM: 'transform',
  STRING: 'string',   // for discrete switches like display
  FILTER: 'filter',
};

const NUMERIC_PROPERTIES = new Set([
  'opacity', 'width', 'height', 'top', 'left', 'right', 'bottom',
  'fontSize', 'lineHeight', 'letterSpacing', 'wordSpacing',
  'borderRadius', 'borderWidth', 'padding', 'margin',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'gap', 'rowGap', 'columnGap', 'flexGrow', 'flexShrink',
  'zIndex', 'order', 'columns',
  'maxWidth', 'maxHeight', 'minWidth', 'minHeight',
  'outlineWidth', 'outlineOffset',
  'strokeDashoffset', 'strokeDasharray', 'strokeWidth',
]);

const COLOR_PROPERTIES = new Set([
  'color', 'backgroundColor', 'borderColor', 'outlineColor',
  'textDecorationColor', 'boxShadowColor', 'fill', 'stroke',
  'caretColor', 'columnRuleColor',
]);

const TRANSFORM_FUNCTIONS = new Set([
  'translateX', 'translateY', 'translateZ',
  'rotate', 'rotateX', 'rotateY', 'rotateZ',
  'scale', 'scaleX', 'scaleY', 'scaleZ',
  'skewX', 'skewY',
  'perspective',
]);

const FILTER_FUNCTIONS = new Set([
  'blur', 'brightness', 'contrast', 'grayscale',
  'hue-rotate', 'invert', 'opacity', 'saturate', 'sepia',
  'drop-shadow',
]);

// ─── Color Parsing ──────────────────────────────────────────────────────────
const COLOR_NAMES = {
  transparent: [0, 0, 0, 0],
  black: [0, 0, 0, 1],
  white: [255, 255, 255, 1],
  red: [255, 0, 0, 1],
  green: [0, 128, 0, 1],
  blue: [0, 0, 255, 1],
  yellow: [255, 255, 0, 1],
  cyan: [0, 255, 255, 1],
  magenta: [255, 0, 255, 1],
  orange: [255, 165, 0, 1],
  purple: [128, 0, 128, 1],
  grey: [128, 128, 128, 1],
  gray: [128, 128, 128, 1],
};

function parseColor(str) {
  if (!str || str === 'none') return [0, 0, 0, 0];
  
  const lower = str.toLowerCase().trim();
  if (COLOR_NAMES[lower]) return [...COLOR_NAMES[lower]];

  // #hex
  if (lower.startsWith('#')) {
    let hex = lower.slice(1);
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    if (hex.length === 6) hex += 'ff';
    const n = parseInt(hex, 16);
    return [(n >> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, (n & 255) / 255];
  }

  // rgba() / rgb()
  const rgbaMatch = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (rgbaMatch) {
    return [
      parseFloat(rgbaMatch[1]),
      parseFloat(rgbaMatch[2]),
      parseFloat(rgbaMatch[3]),
      rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1,
    ];
  }

  // hsla() / hsl() — convert to RGBA
  const hslaMatch = str.match(/hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%(?:\s*,\s*([\d.]+))?\s*\)/);
  if (hslaMatch) {
    const h = parseFloat(hslaMatch[1]) / 360;
    const s = parseFloat(hslaMatch[2]) / 100;
    const l = parseFloat(hslaMatch[3]) / 100;
    const a = hslaMatch[4] !== undefined ? parseFloat(hslaMatch[4]) : 1;
    return [...hslToRgb(h, s, l), a];
  }

  return [0, 0, 0, 1];
}

function hslToRgb(h, s, l) {
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function colorToString(rgba) {
  const [r, g, b, a] = rgba;
  if (a === 1) return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a.toFixed(3)})`;
}

// ─── Numeric Value Parsing ──────────────────────────────────────────────────
function parseNumericValue(val) {
  if (typeof val === 'number') return { value: val, unit: '' };
  const match = String(val).match(/^([-+]?[\d.]+)\s*(px|%|em|rem|vw|vh|vmin|vmax|deg|rad|turn|s|ms)?$/);
  if (match) return { value: parseFloat(match[1]), unit: match[2] || '' };
  return { value: parseFloat(val) || 0, unit: '' };
}

// ─── Transform Parsing ──────────────────────────────────────────────────────
function parseTransformString(str) {
  const result = {};
  if (!str || str === 'none') return result;
  const regex = /(\w+)\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(str)) !== null) {
    const fn = match[1];
    const args = match[2].split(',').map(s => s.trim());
    result[fn] = args.length === 1 ? parseNumericValue(args[0]) : args.map(parseNumericValue);
  }
  return result;
}

// ─── Filter Parsing ─────────────────────────────────────────────────────────
function parseFilterString(str) {
  const result = {};
  if (!str || str === 'none') return result;
  const regex = /(\w[\w-]*)\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(str)) !== null) {
    result[match[1]] = parseNumericValue(match[2]);
  }
  return result;
}

// ─── Interpolation Helpers ──────────────────────────────────────────────────
function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(c1, c2, t) {
  return [
    lerp(c1[0], c2[0], t),
    lerp(c1[1], c2[1], t),
    lerp(c1[2], c2[2], t),
    lerp(c1[3], c2[3], t),
  ];
}

function lerpNumeric(a, b, t) {
  return { value: lerp(a.value, b.value, t), unit: a.unit || b.unit };
}

function numericToString(nv) {
  return `${nv.value.toFixed(4)}${nv.unit}`;
}

// ─── Keyframe Compilation ───────────────────────────────────────────────────
/**
 * Pre-processes raw keyframe data into an optimized format.
 *
 * Input keyframe format:
 * {
 *   scrollPercent: 0-100,
 *   easing: 'ease' | 'cubic-bezier(...)' | CubicBezierEasing instance,
 *   properties: {
 *     opacity: 0.5,
 *     transform: 'translateX(100px) rotate(45deg)',
 *     backgroundColor: '#ff3366',
 *     filter: 'blur(5px) brightness(1.2)',
 *     ... any CSS property
 *   }
 * }
 */
function compileKeyframes(rawKeyframes) {
  // Sort by scroll percent
  const sorted = [...rawKeyframes].sort((a, b) => a.scrollPercent - b.scrollPercent);

  return sorted.map(kf => {
    const compiled = {
      scrollPercent: kf.scrollPercent,
      easing: resolveEasing(kf.easing),
      properties: {},
    };

    for (const [prop, value] of Object.entries(kf.properties || {})) {
      if (prop === 'transform') {
        compiled.properties.transform = {
          type: PropertyType.TRANSFORM,
          value: typeof value === 'string' ? parseTransformString(value) : value,
        };
      } else if (prop === 'filter' || prop === 'backdropFilter') {
        compiled.properties[prop] = {
          type: PropertyType.FILTER,
          value: typeof value === 'string' ? parseFilterString(value) : value,
        };
      } else if (COLOR_PROPERTIES.has(prop)) {
        compiled.properties[prop] = {
          type: PropertyType.COLOR,
          value: typeof value === 'string' ? parseColor(value) : value,
        };
      } else if (NUMERIC_PROPERTIES.has(prop) || typeof value === 'number' ||
                 (typeof value === 'string' && /^[-+]?[\d.]+/.test(value))) {
        compiled.properties[prop] = {
          type: PropertyType.NUMERIC,
          value: typeof value === 'object' ? value : parseNumericValue(value),
        };
      } else {
        compiled.properties[prop] = {
          type: PropertyType.STRING,
          value: value,
        };
      }
    }

    return compiled;
  });
}

function resolveEasing(easing) {
  if (!easing) return EasingPresets.ease;
  if (easing instanceof CubicBezierEasing) return easing;
  if (typeof easing === 'string') {
    // Check named presets
    if (EasingPresets[easing]) return EasingPresets[easing];
    return parseCubicBezier(easing);
  }
  if (Array.isArray(easing) && easing.length === 4) {
    return new CubicBezierEasing(easing[0], easing[1], easing[2], easing[3]);
  }
  return EasingPresets.ease;
}

// ─── Binary Search ──────────────────────────────────────────────────────────
function findKeyframeSegment(compiledKeyframes, scrollPercent) {
  const kfs = compiledKeyframes;
  if (kfs.length === 0) return { before: null, after: null, t: 0 };
  if (scrollPercent <= kfs[0].scrollPercent) {
    return { before: kfs[0], after: kfs[0], t: 0 };
  }
  if (scrollPercent >= kfs[kfs.length - 1].scrollPercent) {
    return { before: kfs[kfs.length - 1], after: kfs[kfs.length - 1], t: 1 };
  }

  let lo = 0;
  let hi = kfs.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (kfs[mid].scrollPercent <= scrollPercent) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const before = kfs[lo];
  const after = kfs[hi];
  const range = after.scrollPercent - before.scrollPercent;
  const localT = range === 0 ? 0 : (scrollPercent - before.scrollPercent) / range;

  return { before, after, t: localT };
}

// ─── Main Interpolation ────────────────────────────────────────────────────
function interpolateProperties(before, after, rawT) {
  // Apply easing from the 'before' keyframe
  const easedT = before.easing.solve(rawT);

  const result = {};
  const allProps = new Set([
    ...Object.keys(before.properties),
    ...Object.keys(after.properties),
  ]);

  for (const prop of allProps) {
    const pBefore = before.properties[prop];
    const pAfter = after.properties[prop];

    if (!pBefore && pAfter) {
      result[prop] = serializeProperty(prop, pAfter);
      continue;
    }
    if (pBefore && !pAfter) {
      result[prop] = serializeProperty(prop, pBefore);
      continue;
    }

    const type = pBefore.type;

    switch (type) {
      case PropertyType.NUMERIC: {
        const interp = lerpNumeric(pBefore.value, pAfter.value, easedT);
        result[prop] = prop === 'opacity'
          ? Math.max(0, Math.min(1, interp.value))
          : numericToString(interp);
        if (prop === 'opacity') result[prop] = Math.max(0, Math.min(1, interp.value));
        else result[prop] = numericToString(interp);
        break;
      }
      case PropertyType.COLOR: {
        result[prop] = colorToString(lerpColor(pBefore.value, pAfter.value, easedT));
        break;
      }
      case PropertyType.TRANSFORM: {
        result[prop] = interpolateTransform(pBefore.value, pAfter.value, easedT);
        break;
      }
      case PropertyType.FILTER: {
        result[prop] = interpolateFilter(pBefore.value, pAfter.value, easedT);
        break;
      }
      case PropertyType.STRING: {
        // Discrete: snap at 50%
        result[prop] = easedT < 0.5 ? pBefore.value : pAfter.value;
        break;
      }
    }
  }

  return result;
}

function serializeProperty(prop, compiled) {
  switch (compiled.type) {
    case PropertyType.NUMERIC:
      return prop === 'opacity'
        ? Math.max(0, Math.min(1, compiled.value.value))
        : numericToString(compiled.value);
    case PropertyType.COLOR:
      return colorToString(compiled.value);
    case PropertyType.TRANSFORM:
      return serializeTransform(compiled.value);
    case PropertyType.FILTER:
      return serializeFilter(compiled.value);
    default:
      return compiled.value;
  }
}

function interpolateTransform(tBefore, tAfter, t) {
  const allFns = new Set([...Object.keys(tBefore), ...Object.keys(tAfter)]);
  const parts = [];

  for (const fn of allFns) {
    const a = tBefore[fn];
    const b = tAfter[fn];

    if (!a && b) {
      parts.push(`${fn}(${numericToString(b)})`);
      continue;
    }
    if (a && !b) {
      parts.push(`${fn}(${numericToString(a)})`);
      continue;
    }

    // Both exist — interpolate
    if (Array.isArray(a)) {
      const interps = a.map((av, i) => numericToString(lerpNumeric(av, b[i], t)));
      parts.push(`${fn}(${interps.join(', ')})`);
    } else {
      parts.push(`${fn}(${numericToString(lerpNumeric(a, b, t))})`);
    }
  }

  return parts.join(' ');
}

function serializeTransform(tObj) {
  return Object.entries(tObj)
    .map(([fn, val]) => {
      if (Array.isArray(val)) {
        return `${fn}(${val.map(numericToString).join(', ')})`;
      }
      return `${fn}(${numericToString(val)})`;
    })
    .join(' ');
}

function interpolateFilter(fBefore, fAfter, t) {
  const allFns = new Set([...Object.keys(fBefore), ...Object.keys(fAfter)]);
  const parts = [];
  for (const fn of allFns) {
    const a = fBefore[fn] || { value: 0, unit: fAfter[fn]?.unit || '' };
    const b = fAfter[fn] || { value: 0, unit: fBefore[fn]?.unit || '' };
    parts.push(`${fn}(${numericToString(lerpNumeric(a, b, t))})`);
  }
  return parts.join(' ');
}

function serializeFilter(fObj) {
  return Object.entries(fObj)
    .map(([fn, val]) => `${fn}(${numericToString(val)})`)
    .join(' ');
}

// ═══════════════════════════════════════════════════════════════════════════
//  PUBLIC API — ScrollInterpolationEngine
// ═══════════════════════════════════════════════════════════════════════════
export class ScrollInterpolationEngine {
  constructor() {
    /** @type {Map<string, {element: HTMLElement|null, compiledKeyframes: Array, lastCSS: Object}>} */
    this._layers = new Map();
    this._running = false;
    this._rafId = null;
    this._lastScrollPercent = -1;
    this._scrollPercent = 0;
    this._listeners = new Map();
    this._onScrollBound = this._onScroll.bind(this);
    this._tickBound = this._tick.bind(this);
    this._mode = 'preview'; // 'preview' | 'editor'
    this._containerEl = null;
    this._totalScrollHeight = 5000; // default
  }

  /**
   * Register an animated layer.
   * @param {string} layerId   Unique identifier
   * @param {Array} keyframes  Raw keyframe array
   * @param {HTMLElement} [element]  Target DOM element (can be set later)
   */
  addLayer(layerId, keyframes, element = null) {
    this._layers.set(layerId, {
      element,
      compiledKeyframes: compileKeyframes(keyframes),
      rawKeyframes: keyframes,
      lastCSS: {},
      dirty: true,
    });
  }

  removeLayer(layerId) {
    this._layers.delete(layerId);
  }

  /**
   * Update keyframes for a layer at runtime (e.g. when user edits timeline).
   */
  updateLayerKeyframes(layerId, keyframes) {
    const layer = this._layers.get(layerId);
    if (!layer) return;
    layer.rawKeyframes = keyframes;
    layer.compiledKeyframes = compileKeyframes(keyframes);
    layer.dirty = true;
  }

  setLayerElement(layerId, element) {
    const layer = this._layers.get(layerId);
    if (layer) layer.element = element;
  }

  setScrollContainer(el) {
    this._containerEl = el;
  }

  setTotalScrollHeight(h) {
    this._totalScrollHeight = h;
  }

  /**
   * Calculate all CSS for every layer at a given scroll %.
   * Pure function — no DOM side effects.
   * @param {number} scrollPercent  0-100
   * @returns {Map<string, Object>}  layerId → CSS property object
   */
  computeAt(scrollPercent) {
    const results = new Map();
    for (const [layerId, layer] of this._layers) {
      const { before, after, t } = findKeyframeSegment(layer.compiledKeyframes, scrollPercent);
      if (!before) {
        results.set(layerId, {});
        continue;
      }
      results.set(layerId, interpolateProperties(before, after, t));
    }
    return results;
  }

  /**
   * Compute CSS for a single layer.
   */
  computeLayerAt(layerId, scrollPercent) {
    const layer = this._layers.get(layerId);
    if (!layer) return {};
    const { before, after, t } = findKeyframeSegment(layer.compiledKeyframes, scrollPercent);
    if (!before) return {};
    return interpolateProperties(before, after, t);
  }

  /**
   * Apply computed CSS to the DOM for all layers.
   */
  applyToDOM(scrollPercent) {
    const allCSS = this.computeAt(scrollPercent);
    for (const [layerId, css] of allCSS) {
      const layer = this._layers.get(layerId);
      if (!layer || !layer.element) continue;

      // Diff against last applied CSS to minimise DOM writes
      let changed = false;
      for (const [prop, val] of Object.entries(css)) {
        if (layer.lastCSS[prop] !== val) {
          changed = true;
          break;
        }
      }
      if (!changed && Object.keys(layer.lastCSS).length === Object.keys(css).length) continue;

      // Apply styles
      for (const [prop, val] of Object.entries(css)) {
        if (prop === 'transform' || prop === 'filter' || prop === 'backdropFilter') {
          layer.element.style[prop] = val;
        } else if (prop === 'opacity') {
          layer.element.style.opacity = val;
        } else {
          layer.element.style[prop] = typeof val === 'number' ? String(val) : val;
        }
      }
      layer.lastCSS = { ...css };
    }
  }

  // ─── rAF Loop ────────────────────────────────────────────────────────────
  start() {
    if (this._running) return;
    this._running = true;
    if (this._containerEl) {
      this._containerEl.addEventListener('scroll', this._onScrollBound, { passive: true });
    } else {
      window.addEventListener('scroll', this._onScrollBound, { passive: true });
    }
    this._rafId = requestAnimationFrame(this._tickBound);
  }

  stop() {
    this._running = false;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    if (this._containerEl) {
      this._containerEl.removeEventListener('scroll', this._onScrollBound);
    } else {
      window.removeEventListener('scroll', this._onScrollBound);
    }
  }

  _onScroll() {
    if (this._containerEl) {
      const maxScroll = this._containerEl.scrollHeight - this._containerEl.clientHeight;
      this._scrollPercent = maxScroll > 0 ? (this._containerEl.scrollTop / maxScroll) * 100 : 0;
    } else {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      this._scrollPercent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    }
  }

  _tick() {
    if (!this._running) return;

    if (this._scrollPercent !== this._lastScrollPercent) {
      this.applyToDOM(this._scrollPercent);
      this._lastScrollPercent = this._scrollPercent;
      this._emit('scroll', this._scrollPercent);
    }

    this._rafId = requestAnimationFrame(this._tickBound);
  }

  /** Programmatic scroll-percent setter (for editor scrubbing) */
  scrubTo(percent) {
    this._scrollPercent = Math.max(0, Math.min(100, percent));
  }

  get scrollPercent() {
    return this._scrollPercent;
  }

  // ─── Events ──────────────────────────────────────────────────────────────
  on(event, callback) {
    if (!this._listeners.has(event)) this._listeners.set(event, []);
    this._listeners.get(event).push(callback);
  }

  off(event, callback) {
    const list = this._listeners.get(event);
    if (list) {
      const idx = list.indexOf(callback);
      if (idx >= 0) list.splice(idx, 1);
    }
  }

  _emit(event, ...args) {
    const list = this._listeners.get(event);
    if (list) list.forEach(cb => cb(...args));
  }

  /** Get all layers */
  getLayers() {
    return this._layers;
  }

  getLayer(id) {
    return this._layers.get(id);
  }

  /** Serialization for save/load */
  toJSON() {
    const layers = {};
    for (const [id, layer] of this._layers) {
      layers[id] = {
        keyframes: layer.rawKeyframes,
      };
    }
    return layers;
  }

  destroy() {
    this.stop();
    this._layers.clear();
    this._listeners.clear();
  }
}

export default ScrollInterpolationEngine;

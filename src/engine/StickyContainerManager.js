/**
 * StickyContainerManager — Handles the math for "pinning" elements to the screen
 * while the user scrolls past them, applying transformations dynamically.
 *
 * In scroll-driven stories, a "sticky section" is a portion of the page that
 * remains fixed in the viewport while the scroll position advances. The content
 * within is animated based on the local scroll progress within that section.
 *
 * Anatomy:
 *   ┌──────────────────────────┐  ← Outer wrapper (tall, sets scroll runway)
 *   │                          │
 *   │  ┌────────────────────┐  │  ← Sticky container (position: sticky; top: 0)
 *   │  │                    │  │
 *   │  │   Animated layers  │  │  ← Layers animated 0-100% within this section
 *   │  │                    │  │
 *   │  └────────────────────┘  │
 *   │                          │
 *   │   (extra scroll runway)  │  ← This empty space creates the scroll distance
 *   │                          │
 *   └──────────────────────────┘
 */

export class StickySection {
  /**
   * @param {Object} config
   * @param {string} config.id          Unique section identifier
   * @param {string} config.title       Human-readable label
   * @param {number} config.scrollRunway  How many viewport-heights of scrolling (e.g. 5 = 5vh)
   * @param {number} [config.startPercent]  Global scroll % where this section begins
   * @param {number} [config.endPercent]    Global scroll % where this section ends
   * @param {string} [config.background]   Background color/gradient for the section
   */
  constructor(config) {
    this.id = config.id;
    this.title = config.title || 'Untitled Section';
    this.scrollRunway = config.scrollRunway || 5;
    this.startPercent = config.startPercent || 0;
    this.endPercent = config.endPercent || 100;
    this.background = config.background || 'transparent';
    this.layers = [];

    // DOM references (set when rendered)
    this.outerEl = null;
    this.stickyEl = null;
  }

  /**
   * Convert a global scroll % to local section progress (0-100).
   * @param {number} globalPercent  0-100
   * @returns {number} localPercent  0-100 (clamped)
   */
  globalToLocal(globalPercent) {
    if (globalPercent <= this.startPercent) return 0;
    if (globalPercent >= this.endPercent) return 100;
    const range = this.endPercent - this.startPercent;
    if (range === 0) return 0;
    return ((globalPercent - this.startPercent) / range) * 100;
  }

  /**
   * Convert local section progress back to global %.
   */
  localToGlobal(localPercent) {
    const range = this.endPercent - this.startPercent;
    return this.startPercent + (localPercent / 100) * range;
  }

  /**
   * Check if a global scroll % falls within this section.
   */
  isActive(globalPercent) {
    return globalPercent >= this.startPercent && globalPercent <= this.endPercent;
  }

  addLayer(layerConfig) {
    this.layers.push(layerConfig);
  }

  removeLayer(layerId) {
    this.layers = this.layers.filter(l => l.id !== layerId);
  }
}

export class StickyContainerManager {
  constructor() {
    /** @type {StickySection[]} */
    this.sections = [];
    this._sectionMap = new Map();
  }

  /**
   * Add a sticky section.
   * @param {Object} config  Section configuration
   * @returns {StickySection}
   */
  addSection(config) {
    const section = new StickySection(config);
    this.sections.push(section);
    this._sectionMap.set(section.id, section);
    this._recalculateGlobalPositions();
    return section;
  }

  removeSection(id) {
    this.sections = this.sections.filter(s => s.id !== id);
    this._sectionMap.delete(id);
    this._recalculateGlobalPositions();
  }

  getSection(id) {
    return this._sectionMap.get(id);
  }

  /**
   * Auto-distribute sections evenly across the full scroll range.
   */
  _recalculateGlobalPositions() {
    if (this.sections.length === 0) return;
    const totalRunway = this.sections.reduce((sum, s) => sum + s.scrollRunway, 0);
    let cursor = 0;
    for (const section of this.sections) {
      const fraction = section.scrollRunway / totalRunway;
      section.startPercent = cursor;
      section.endPercent = cursor + fraction * 100;
      cursor = section.endPercent;
    }
  }

  /**
   * Given a global scroll %, find the active section and compute its local progress.
   * @param {number} globalPercent  0-100
   * @returns {{ section: StickySection|null, localPercent: number }}
   */
  resolveScroll(globalPercent) {
    for (const section of this.sections) {
      if (section.isActive(globalPercent)) {
        return {
          section,
          localPercent: section.globalToLocal(globalPercent),
        };
      }
    }
    // Return nearest section
    if (this.sections.length > 0) {
      if (globalPercent <= this.sections[0].startPercent) {
        return { section: this.sections[0], localPercent: 0 };
      }
      const last = this.sections[this.sections.length - 1];
      return { section: last, localPercent: 100 };
    }
    return { section: null, localPercent: 0 };
  }

  /**
   * Calculate the total document height needed for the scroll runway.
   * @param {number} viewportHeight
   * @returns {number} Total height in pixels
   */
  calculateTotalHeight(viewportHeight) {
    return this.sections.reduce((sum, s) => sum + s.scrollRunway * viewportHeight, 0);
  }

  /**
   * Render the sticky section DOM structure into a container.
   * @param {HTMLElement} container
   * @param {number} viewportHeight
   */
  renderSections(container, viewportHeight) {
    container.innerHTML = '';

    for (const section of this.sections) {
      // Outer wrapper (defines scroll runway)
      const outer = document.createElement('div');
      outer.className = 'sticky-section-outer';
      outer.dataset.sectionId = section.id;
      outer.style.height = `${section.scrollRunway * 100}vh`;
      outer.style.position = 'relative';

      // Sticky container
      const sticky = document.createElement('div');
      sticky.className = 'sticky-section-inner';
      sticky.style.position = 'sticky';
      sticky.style.top = '0';
      sticky.style.width = '100%';
      sticky.style.height = '100vh';
      sticky.style.overflow = 'hidden';
      if (section.background && section.background !== 'transparent') {
        sticky.style.background = section.background;
      }

      outer.appendChild(sticky);
      container.appendChild(outer);

      section.outerEl = outer;
      section.stickyEl = sticky;
    }
  }

  /** Serialize for save */
  toJSON() {
    return this.sections.map(s => ({
      id: s.id,
      title: s.title,
      scrollRunway: s.scrollRunway,
      background: s.background,
      layers: s.layers.map(l => l.id),
    }));
  }

  /** Restore from saved data */
  fromJSON(data) {
    this.sections = [];
    this._sectionMap.clear();
    for (const d of data) {
      this.addSection(d);
    }
  }
}

export default StickyContainerManager;

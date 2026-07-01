/**
 * PreviewViewport — The central viewport showing a live, scroll-driven preview
 * of the current scene. Renders all layers with their animated properties
 * based on the current scrub position.
 */

export class PreviewViewport {
  /**
   * @param {HTMLElement} container
   * @param {Object} options
   * @param {Function} options.onScroll        Callback when user scrolls inside preview
   * @param {Function} options.onElementClick  Called with layerId when user clicks an element
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this._layers = [];
    this._sections = [];
    this._layerElements = new Map();
    this._scrollPercent = 0;
    this._isPreviewMode = false;

    this._build();
  }

  _build() {
    this.container.innerHTML = '';
    this.container.classList.add('preview-viewport');

    // Toolbar
    const toolbar = document.createElement('div');
    toolbar.className = 'pv-toolbar';
    toolbar.innerHTML = `
      <div class="pv-toolbar-left">
        <button class="pv-btn pv-btn-device active" data-device="desktop" title="Desktop View">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="2" width="14" height="10" rx="1" stroke="currentColor" stroke-width="1.2" fill="none"/>
            <path d="M5 14H11" stroke="currentColor" stroke-width="1.2"/>
            <path d="M8 12V14" stroke="currentColor" stroke-width="1.2"/>
          </svg>
        </button>
        <button class="pv-btn pv-btn-device" data-device="tablet" title="Tablet View">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="3" y="1" width="10" height="14" rx="1.5" stroke="currentColor" stroke-width="1.2" fill="none"/>
            <circle cx="8" cy="13" r="0.8" fill="currentColor"/>
          </svg>
        </button>
        <button class="pv-btn pv-btn-device" data-device="mobile" title="Mobile View">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="4" y="1" width="8" height="14" rx="1.5" stroke="currentColor" stroke-width="1.2" fill="none"/>
            <circle cx="8" cy="13" r="0.8" fill="currentColor"/>
          </svg>
        </button>
      </div>
      <div class="pv-toolbar-center">
        <span class="pv-scene-title"></span>
      </div>
      <div class="pv-toolbar-right">
        <button class="pv-btn pv-btn-grid" title="Toggle Grid">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M0 5.5H16M0 10.5H16M5.5 0V16M10.5 0V16" stroke="currentColor" stroke-width="0.5" opacity="0.5"/>
          </svg>
        </button>
        <button class="pv-btn pv-btn-preview" title="Toggle Live Preview">▶ Preview</button>
      </div>
    `;
    this.container.appendChild(toolbar);

    this._sceneTitleEl = toolbar.querySelector('.pv-scene-title');

    // Preview frame
    const frame = document.createElement('div');
    frame.className = 'pv-frame';
    this._frameEl = frame;

    // Section background container
    const bgContainer = document.createElement('div');
    bgContainer.className = 'pv-bg-container';
    this._bgContainerEl = bgContainer;
    frame.appendChild(bgContainer);

    // Layer canvas (the area where animated elements live)
    const canvas = document.createElement('div');
    canvas.className = 'pv-canvas';
    this._canvasEl = canvas;
    frame.appendChild(canvas);

    // Grid overlay
    const grid = document.createElement('div');
    grid.className = 'pv-grid-overlay hidden';
    this._gridEl = grid;
    frame.appendChild(grid);

    // Selection highlight
    const selHighlight = document.createElement('div');
    selHighlight.className = 'pv-selection-highlight hidden';
    this._selHighlightEl = selHighlight;
    frame.appendChild(selHighlight);

    // Scroll position indicator
    const scrollIndicator = document.createElement('div');
    scrollIndicator.className = 'pv-scroll-indicator';
    scrollIndicator.innerHTML = `
      <div class="pv-scroll-bar">
        <div class="pv-scroll-thumb"></div>
      </div>
      <span class="pv-scroll-label">0%</span>
    `;
    frame.appendChild(scrollIndicator);
    this._scrollThumbEl = scrollIndicator.querySelector('.pv-scroll-thumb');
    this._scrollLabelEl = scrollIndicator.querySelector('.pv-scroll-label');

    this.container.appendChild(frame);

    this._attachEvents(toolbar);
  }

  _attachEvents(toolbar) {
    // Device buttons
    toolbar.querySelectorAll('.pv-btn-device').forEach(btn => {
      btn.addEventListener('click', () => {
        toolbar.querySelectorAll('.pv-btn-device').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this._setDeviceMode(btn.dataset.device);
      });
    });

    // Grid toggle
    toolbar.querySelector('.pv-btn-grid').addEventListener('click', () => {
      this._gridEl.classList.toggle('hidden');
    });

    // Preview mode
    toolbar.querySelector('.pv-btn-preview').addEventListener('click', (e) => {
      this._isPreviewMode = !this._isPreviewMode;
      e.target.classList.toggle('active', this._isPreviewMode);
      e.target.textContent = this._isPreviewMode ? '⏹ Stop' : '▶ Preview';
      this._frameEl.classList.toggle('previewing', this._isPreviewMode);
    });

    // Click layer elements
    this._canvasEl.addEventListener('click', (e) => {
      const layerEl = e.target.closest('.pv-layer-element');
      if (layerEl && this.options.onElementClick) {
        this.options.onElementClick(layerEl.dataset.layerId);
      }
    });
  }

  _setDeviceMode(mode) {
    const widths = { desktop: '100%', tablet: '768px', mobile: '375px' };
    this._frameEl.style.maxWidth = widths[mode] || '100%';
    this._frameEl.classList.remove('device-desktop', 'device-tablet', 'device-mobile');
    this._frameEl.classList.add(`device-${mode}`);
  }

  // ─── Data Methods ────────────────────────────────────────────────────────

  setScene(scene) {
    this._sceneTitleEl.textContent = scene.name;
    this._sections = scene.sections || [];
    this._layers = scene.layers || [];
    this._buildLayerElements();
    this._renderSectionBackgrounds();
  }

  _buildLayerElements() {
    this._canvasEl.innerHTML = '';
    this._layerElements.clear();

    for (const layer of this._layers) {
      const el = document.createElement('div');
      el.className = `pv-layer-element pv-layer-${layer.type}`;
      el.dataset.layerId = layer.id;

      // Apply initial CSS
      if (layer.initialCSS) {
        Object.assign(el.style, layer.initialCSS);
      }

      // Set content
      if (layer.content) {
        if (layer.type === 'text') {
          el.textContent = layer.content;
        } else {
          el.textContent = layer.content;
        }
      }

      this._canvasEl.appendChild(el);
      this._layerElements.set(layer.id, el);
    }
  }

  _renderSectionBackgrounds() {
    this._bgContainerEl.innerHTML = '';

    // Find the active section at current scroll
    const totalSections = this._sections.length;
    if (totalSections === 0) return;

    // Render a composite background
    const bg = document.createElement('div');
    bg.className = 'pv-section-bg';
    bg.style.width = '100%';
    bg.style.height = '100%';
    bg.style.position = 'absolute';
    bg.style.top = '0';
    bg.style.left = '0';
    this._bgContainerEl.appendChild(bg);
    this._activeBgEl = bg;
  }

  /**
   * Apply computed CSS from the interpolation engine.
   * @param {Map<string, Object>} computedCSS  layerId → CSS properties
   * @param {number} scrollPercent
   */
  applyCSS(computedCSS, scrollPercent) {
    this._scrollPercent = scrollPercent;

    for (const [layerId, css] of computedCSS) {
      const el = this._layerElements.get(layerId);
      if (!el) continue;

      for (const [prop, value] of Object.entries(css)) {
        if (prop === 'transform' || prop === 'filter' || prop === 'backdropFilter') {
          el.style[prop] = value;
        } else if (prop === 'opacity') {
          el.style.opacity = typeof value === 'number' ? value : parseFloat(value);
        } else {
          el.style[prop] = typeof value === 'number' ? String(value) : value;
        }
      }
    }

    // Update scroll indicator
    this._scrollThumbEl.style.top = `${scrollPercent}%`;
    this._scrollLabelEl.textContent = `${scrollPercent.toFixed(1)}%`;

    // Update section background
    this._updateSectionBackground(scrollPercent);
  }

  _updateSectionBackground(scrollPercent) {
    if (!this._activeBgEl || this._sections.length === 0) return;

    // Find which section we're in
    const totalRunway = this._sections.reduce((s, sec) => s + sec.scrollRunway, 0);
    let cursor = 0;
    for (const section of this._sections) {
      const frac = section.scrollRunway / totalRunway;
      const start = cursor;
      const end = cursor + frac * 100;
      if (scrollPercent >= start && scrollPercent <= end) {
        this._activeBgEl.style.background = section.background || '#000';
        return;
      }
      cursor = end;
    }
    // Default to last section
    this._activeBgEl.style.background = this._sections[this._sections.length - 1].background || '#000';
  }

  /**
   * Highlight a selected layer in the viewport.
   */
  highlightLayer(layerId) {
    // Remove previous highlights
    this._canvasEl.querySelectorAll('.pv-layer-element').forEach(el => {
      el.classList.remove('pv-highlighted');
    });

    if (layerId) {
      const el = this._layerElements.get(layerId);
      if (el) {
        el.classList.add('pv-highlighted');
      }
    }
  }

  /**
   * Get the DOM element for a layer (used by the engine).
   */
  getLayerElement(layerId) {
    return this._layerElements.get(layerId);
  }

  getAllLayerElements() {
    return this._layerElements;
  }

  refresh() {
    this._buildLayerElements();
  }

  destroy() {
    this.container.innerHTML = '';
  }
}

export default PreviewViewport;
